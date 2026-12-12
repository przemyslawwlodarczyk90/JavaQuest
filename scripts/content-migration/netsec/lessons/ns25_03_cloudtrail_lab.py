"""Lab 25/03: CloudTrail w praktyce — zapytania wykrywające na prawdziwych logach. Bez Dockera i bez konta AWS.

Dane: publiczny, zanonimizowany zbiór CloudTrail z serwisu szkoleniowego flaws.cloud (Summit Route, 2017–2020,
ok. 1,9 mln zdarzeń; klucze ćwiczeniowe celowo ujawnione, więc są tu prawdziwe próby ataków z internetu).
Plik (~250 MB) jest pobierany do katalogu roboczego na D:, spłaszczany strumieniowo (ijson) do NDJSON i ładowany do DuckDB
(SQL zbliżony do Atheny/Trino; limit pamięci 1 GB). Osiem zapytań wykrywających — każde w wersji DuckDB (uruchamiane)
i Athena (tabela CloudTrail z partycjami, tekst do skopiowania). Po zakończeniu wszystko jest usuwane.
Uruchom (po source env.sh): python -I ns25_03_cloudtrail_lab.py [--json]
"""
import glob
import gzip
import json
import os
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
URL = "https://summitroute.com/downloads/flaws_cloudtrail_logs.tar"
VERS = {"duckdb": "2.0.1", "ijson": "3.4.0"}

# (id, nazwa, MITRE ATT&CK, zapytanie DuckDB, zapytanie Athena)
DETECTIONS = [
    ("D1", "Logowanie do konsoli bez MFA", "T1078.004 Valid Accounts: Cloud Accounts",
     """select uType, coalesce(uName, '-') as kto, mfaUsed as mfa, loginResult as wynik, count(*) as n, count(distinct sourceIPAddress) as ip
        from ct where eventName = 'ConsoleLogin' and mfaUsed = 'No'
        group by all order by n desc""",
     """SELECT useridentity.type, useridentity.username, json_extract_scalar(additionaleventdata, '$.MFAUsed') AS mfa,
       json_extract_scalar(responseelements, '$.ConsoleLogin') AS wynik, count(*) AS n, count(DISTINCT sourceipaddress) AS ip
FROM cloudtrail_logs WHERE eventname = 'ConsoleLogin'
  AND json_extract_scalar(additionaleventdata, '$.MFAUsed') = 'No'
  AND timestamp >= '2026/12/01'
GROUP BY 1, 2, 3, 4 ORDER BY n DESC"""),
    ("D2", "Próby wyłączenia lub zmiany CloudTrail", "T1562.008 Impair Defenses: Disable Cloud Logs",
     """select eventTime, eventName, uType, coalesce(uName, '-') as kto, sourceIPAddress, coalesce(errorCode, 'OK') as wynik
        from ct where eventName in ('StopLogging', 'DeleteTrail', 'UpdateTrail', 'PutEventSelectors') order by eventTime""",
     """SELECT eventtime, eventname, useridentity.type, useridentity.arn, sourceipaddress, coalesce(errorcode, 'OK')
FROM cloudtrail_logs
WHERE eventsource = 'cloudtrail.amazonaws.com'
  AND eventname IN ('StopLogging', 'DeleteTrail', 'UpdateTrail', 'PutEventSelectors')
ORDER BY eventtime"""),
    ("D3", "Tworzenie kluczy dostępowych i użytkowników (trwałość)", "T1098.001 Account Manipulation: Additional Cloud Credentials",
     """select eventName, uType, coalesce(uName, '-') as kto, coalesce(errorCode, 'OK') as wynik, count(*) as n, count(distinct sourceIPAddress) as ip
        from ct where eventName in ('CreateAccessKey', 'CreateUser', 'CreateLoginProfile', 'UpdateLoginProfile', 'AttachUserPolicy', 'PutUserPolicy')
        group by all order by n desc limit 12""",
     """SELECT eventname, useridentity.type, useridentity.username, coalesce(errorcode, 'OK') AS wynik,
       count(*) AS n, count(DISTINCT sourceipaddress) AS ip
FROM cloudtrail_logs
WHERE eventsource = 'iam.amazonaws.com'
  AND eventname IN ('CreateAccessKey', 'CreateUser', 'CreateLoginProfile', 'UpdateLoginProfile', 'AttachUserPolicy', 'PutUserPolicy')
GROUP BY 1, 2, 3, 4 ORDER BY n DESC"""),
    ("D4", "Użycie konta root (poza logowaniem)", "T1078.004",
     """select date_trunc('month', eventTime) as miesiac, count(*) as n, count(distinct eventName) as akcje, count(distinct sourceIPAddress) as ip
        from ct where uType = 'Root' and eventName <> 'ConsoleLogin' and coalesce(sourceIPAddress, '') not like '%amazonaws.com'
        group by 1 order by n desc limit 6""",
     """SELECT date_trunc('month', from_iso8601_timestamp(eventtime)) AS miesiac, count(*) AS n,
       count(DISTINCT eventname) AS akcje, count(DISTINCT sourceipaddress) AS ip
FROM cloudtrail_logs
WHERE useridentity.type = 'Root' AND eventname <> 'ConsoleLogin'
  AND sourceipaddress NOT LIKE '%amazonaws.com'
GROUP BY 1 ORDER BY n DESC"""),
    ("D5", "Klucz użytkownika IAM używany z wielu adresów (wyciek)", "T1078.004 / T1552.001",
     """select coalesce(uName, '-') as kto, accessKeyId, count(distinct sourceIPAddress) as ip, count(distinct cast(eventTime as date)) as dni, count(*) as n
        from ct where uType = 'IAMUser' and accessKeyId like 'AKIA%'
        group by all having count(distinct sourceIPAddress) > 20 order by ip desc limit 6""",
     """SELECT useridentity.username, useridentity.accesskeyid, count(DISTINCT sourceipaddress) AS ip,
       count(DISTINCT substr(eventtime, 1, 10)) AS dni, count(*) AS n
FROM cloudtrail_logs
WHERE useridentity.type = 'IAMUser' AND useridentity.accesskeyid LIKE 'AKIA%'
GROUP BY 1, 2 HAVING count(DISTINCT sourceipaddress) > 20 ORDER BY ip DESC"""),
    ("D6", "Kopanie kryptowalut: masowe RunInstances w wielu regionach", "T1496 Resource Hijacking",
     """select cast(eventTime as date) as dzien, count(*) as proby, count(distinct awsRegion) as regiony, count(distinct sourceIPAddress) as ip,
               sum(case when errorCode is null then 1 else 0 end) as udane,
               mode(instanceType) as typ_najczestszy
        from ct where eventName = 'RunInstances' group by 1 order by proby desc limit 5""",
     """SELECT substr(eventtime, 1, 10) AS dzien, count(*) AS proby, count(DISTINCT awsregion) AS regiony,
       count(DISTINCT sourceipaddress) AS ip, count_if(errorcode IS NULL) AS udane,
       max(json_extract_scalar(requestparameters, '$.instanceType')) AS typ
FROM cloudtrail_logs WHERE eventname = 'RunInstances'
GROUP BY 1 ORDER BY proby DESC LIMIT 5"""),
    ("D7", "Narzędzia ofensywne w User-Agent (Kali, Pacu, Parrot)", "T1595 / GuardDuty PenTest:IAMUser/KaliLinux",
     """select case when lower(userAgent) like '%pacu%' then 'pacu' when lower(userAgent) like '%kali%' then 'kali'
                    when lower(userAgent) like '%parrot%' then 'parrot' end as narzedzie,
               count(*) as n, count(distinct sourceIPAddress) as ip, count(distinct eventName) as akcje
        from ct where lower(userAgent) like '%kali%' or lower(userAgent) like '%pacu%' or lower(userAgent) like '%parrot%'
        group by 1 order by n desc""",
     """SELECT CASE WHEN lower(useragent) LIKE '%pacu%' THEN 'pacu' WHEN lower(useragent) LIKE '%kali%' THEN 'kali'
            WHEN lower(useragent) LIKE '%parrot%' THEN 'parrot' END AS narzedzie,
       count(*) AS n, count(DISTINCT sourceipaddress) AS ip, count(DISTINCT eventname) AS akcje
FROM cloudtrail_logs
WHERE lower(useragent) LIKE '%kali%' OR lower(useragent) LIKE '%pacu%' OR lower(useragent) LIKE '%parrot%'
GROUP BY 1 ORDER BY n DESC"""),
    ("D8", "Poświadczenia roli instancji EC2 używane spoza AWS", "T1552.005 Cloud Instance Metadata API / GuardDuty InstanceCredentialExfiltration",
     """select issuer as rola, count(*) as n, count(distinct sourceIPAddress) as ip_spoza_aws, min(eventTime) as pierwsze, max(eventTime) as ostatnie
        from ct where uType = 'AssumedRole' and accessKeyId like 'ASIA%'
          and arn_session like 'i-%'
          and sourceIPAddress not like '%amazonaws.com' and sourceIPAddress not like 'AWS Internal'
        group by 1 order by n desc limit 5""",
     """SELECT useridentity.sessioncontext.sessionissuer.username AS rola, count(*) AS n,
       count(DISTINCT sourceipaddress) AS ip_spoza_aws, min(eventtime), max(eventtime)
FROM cloudtrail_logs
WHERE useridentity.type = 'AssumedRole' AND useridentity.accesskeyid LIKE 'ASIA%'
  AND regexp_like(useridentity.arn, 'assumed-role/[^/]+/i-[0-9a-f]+$')   -- sesja = ID instancji
  AND sourceipaddress NOT LIKE '%amazonaws.com' AND sourceipaddress <> 'AWS Internal'
GROUP BY 1 ORDER BY n DESC"""),
]


def main():
    """Proces nadrzędny: katalog roboczy i sprzątanie; analiza w procesie potomnym (załadowana biblioteka DuckDB blokuje pliki na Windows)."""
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2503_", dir=base)
    try:
        r = subprocess.run([sys.executable, "-I", os.path.abspath(__file__), "--worker", work], capture_output=True, timeout=3600)
        if r.returncode:
            raise SystemExit(r.stderr.decode("utf-8", "replace")[-3000:])
        out = json.loads(r.stdout.decode("utf-8"))
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


def worker(work):
    out = {"zrodlo": URL, "wersje": VERS}
    try:
        t0 = time.time()
        py = os.path.join(work, "py")
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", py,
                            f"duckdb=={VERS['duckdb']}", f"ijson=={VERS['ijson']}"], capture_output=True, timeout=900)
        if r.returncode:
            raise RuntimeError("pip: " + r.stderr.decode()[-1500:])
        sys.path.insert(0, py)
        import duckdb
        import ijson
        tar = os.path.join(work, "f.tar")
        with urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "lab-client"}), timeout=900) as resp, open(tar, "wb") as f:
            shutil.copyfileobj(resp, f, 1 << 20)
        out["rozmiar_tar_MB"] = round(os.path.getsize(tar) / 1e6)
        with tarfile.open(tar) as tf:
            tf.extractall(work, filter="data")
        os.remove(tar)
        files = sorted(glob.glob(os.path.join(work, "flaws_cloudtrail_logs", "*.json.gz")))
        nd = os.path.join(work, "events.ndjson")
        n = 0
        with open(nd, "w", encoding="utf-8") as o:
            for fp in files:
                with gzip.open(fp, "rb") as g:
                    for rec in ijson.items(g, "Records.item", use_float=True):
                        u = rec.get("userIdentity") or {}
                        sc = u.get("sessionContext") or {}
                        o.write(json.dumps({
                            "eventTime": rec.get("eventTime"), "eventSource": rec.get("eventSource"), "eventName": rec.get("eventName"),
                            "awsRegion": rec.get("awsRegion"), "sourceIPAddress": rec.get("sourceIPAddress"), "userAgent": (rec.get("userAgent") or "")[:200],
                            "errorCode": rec.get("errorCode"), "uType": u.get("type"), "uName": u.get("userName"), "uArn": u.get("arn"),
                            "accessKeyId": u.get("accessKeyId"), "issuer": (sc.get("sessionIssuer") or {}).get("userName"),
                            # pola zagnieżdżone potrzebne regułom — wyciągnięte tu, bez obcinania JSON
                            "mfaUsed": (rec.get("additionalEventData") or {}).get("MFAUsed") if isinstance(rec.get("additionalEventData"), dict) else None,
                            "loginResult": (rec.get("responseElements") or {}).get("ConsoleLogin") if isinstance(rec.get("responseElements"), dict) else None,
                            "instanceType": (rec.get("requestParameters") or {}).get("instanceType") if isinstance(rec.get("requestParameters"), dict) else None}) + "\n")
                        n += 1
                os.remove(fp)
        out["zdarzen"] = n
        c = duckdb.connect(os.path.join(work, "ct.duckdb"))
        c.execute(f"SET memory_limit='1GB'; SET threads=2; SET preserve_insertion_order=false; SET temp_directory='{os.path.join(work, 'dd').replace(chr(92), '/')}'")
        cols = {k: "VARCHAR" for k in ["eventSource", "eventName", "awsRegion", "sourceIPAddress", "userAgent", "errorCode", "uType", "uName", "uArn",
                                       "accessKeyId", "issuer", "mfaUsed", "loginResult", "instanceType"]}
        cols["eventTime"] = "TIMESTAMP"
        c.execute(f"CREATE TABLE ct AS SELECT *, regexp_extract(uArn, '[^/]+$') AS arn_session FROM read_json('{nd.replace(chr(92), '/')}', "
                  f"format='newline_delimited', columns={json.dumps(cols)})")
        os.remove(nd)
        q = lambda s: [[str(x) if not isinstance(x, (int, float)) or isinstance(x, bool) else x for x in row] for row in c.execute(s).fetchall()]
        out["przeglad"] = {
            "zakres": q("select min(eventTime), max(eventTime), count(distinct sourceIPAddress), count(distinct awsRegion) from ct")[0],
            "typy_tozsamosci": q("select coalesce(uType, '-'), count(*) from ct group by 1 order by 2 desc"),
            "top_zdarzenia": q("select eventName, count(*) from ct group by 1 order by 2 desc limit 8"),
            "top_bledy": q("select coalesce(errorCode, 'OK'), count(*) from ct group by 1 order by 2 desc limit 6"),
            "zrodla_uslug": q("select count(distinct eventSource) from ct")[0][0],
        }
        res = []
        for did, name, attack, sql_d, sql_a in DETECTIONS:
            t = time.time()
            cur = c.execute(sql_d)
            cols_ = [d[0] for d in cur.description]
            rows = [[str(x) if not isinstance(x, (int, float)) or isinstance(x, bool) else x for x in row] for row in cur.fetchall()]
            res.append({"id": did, "nazwa": name, "attack": attack, "kolumny": cols_, "wiersze": rows, "ms": round((time.time() - t) * 1000),
                        "sql_duckdb": " ".join(sql_d.split()), "sql_athena": sql_a})
        out["wykrycia"] = res
        out["czas_s"] = round(time.time() - t0)
    finally:
        try:
            c.close()
        except NameError:
            pass
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    if "--worker" in sys.argv:
        worker(sys.argv[sys.argv.index("--worker") + 1])
    else:
        main()
