"""Lab 25/10 (Boss): naruszenie w chmurze — od sekretu w repozytorium do eksfiltracji danych. Bez konta AWS.

Scenariusz (fikcyjna firma, spójny zestaw dowodów generowany deterministycznie w natywnych formatach):
1) prawdziwe repozytorium git, w którym deweloper commituje application-ci.yml z kluczem CI — wykrywa go prawdziwy gitleaks 8.30.1;
2) CloudTrail (format Records, pliki .json.gz jak w S3): klucz użyty z obcego adresu — rozpoznanie, AssumeRole do eks-deployer,
   DescribeCluster, GetObject z bucketu eksportów, CreateDBSnapshot i ModifyDBSnapshotAttribute (udostępnienie obcemu kontu),
   próba CreateAccessKey;
3) log audytu EKS (JSON Lines): rola eks-deployer listuje i czyta sekrety w przestrzeni sklep;
4) znaleziska GuardDuty (format EventBridge);
5) inwentarz danych (jakie zbiory, ile rekordów, kategorie).
Analiza jak u analityka: oś czasu z korelacją źródeł po tożsamości i adresie, MTTD, zakres, ocena wycieku (RODO), plan ograniczenia,
a dla każdego kroku — czy zatrzymałaby go kontrola z lekcji 24–25 (polityki oceniane ewaluatorem z 25/02).
Uruchom (po source env.sh): python -I ns25_10_boss_lab.py [--json]
"""
import datetime as dt
import glob
import gzip
import importlib.util
import json
import os
import random
import shutil
import string
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("iamlab", os.path.join(HERE, "ns25_02_iam_lab.py"))
iam = importlib.util.module_from_spec(spec)
spec.loader.exec_module(iam)
ACC, ATT_ACC, REG = "222200000001", "999988887777", "eu-central-1"
ATT_IP, CI_IP, VPC_IP = "203.0.113.77", "10.24.8.40", "10.24.3.15"
GL_V = "8.30.1"
T0 = dt.datetime(2026, 12, 5, 9, 12, 0, tzinfo=dt.timezone.utc)


def ts(minutes, seconds=0):
    return (T0 + dt.timedelta(minutes=minutes, seconds=seconds)).strftime("%Y-%m-%dT%H:%M:%SZ")


def ct(m, s, src, name, key, ip, ua, params=None, resp=None, err=None, utype="IAMUser", arn=None, region=REG, data=False):
    r = {"eventVersion": "1.10", "eventTime": ts(m, s), "eventSource": src, "eventName": name, "awsRegion": region, "sourceIPAddress": ip,
         "userAgent": ua, "requestParameters": params, "responseElements": resp, "eventType": "AwsApiCall", "managementEvent": not data,
         "recipientAccountId": ACC, "eventCategory": "Data" if data else "Management",
         "userIdentity": {"type": utype, "arn": arn or f"arn:aws:iam::{ACC}:user/ci-sklep", "accountId": ACC, "accessKeyId": key,
                          **({"userName": "ci-sklep"} if utype == "IAMUser" else {"sessionContext": {"sessionIssuer": {"userName": "eks-deployer", "type": "Role"}}})}}
    if err:
        r["errorCode"], r["errorMessage"] = err, f"User is not authorized to perform: {src.split('.')[0]}:{name}"
    return r


def build(work, rnd):
    key = "AKIA" + "".join(rnd.choice(string.ascii_uppercase + "234567") for _ in range(16))
    secret = "".join(rnd.choice(string.ascii_letters + string.digits + "/+") for _ in range(40))
    sess = "ASIA" + "".join(rnd.choice(string.ascii_uppercase + "234567") for _ in range(16))
    # 1) repozytorium
    repo = os.path.join(work, "sklep-backend")
    os.makedirs(os.path.join(repo, "src", "main", "resources"))
    env = {**os.environ, "GIT_AUTHOR_NAME": "dev", "GIT_AUTHOR_EMAIL": "dev@example.invalid", "GIT_COMMITTER_NAME": "dev", "GIT_COMMITTER_EMAIL": "dev@example.invalid"}

    def git(*a, date=None):
        e = dict(env, **({"GIT_AUTHOR_DATE": date, "GIT_COMMITTER_DATE": date} if date else {}))
        return subprocess.run(["git", "-c", "core.autocrlf=false", *a], cwd=repo, capture_output=True, text=True, env=e, check=True).stdout.strip()

    git("init", "-q", "-b", "main")
    open(os.path.join(repo, "README.md"), "w").write("# sklep-backend\n")
    open(os.path.join(repo, "src", "main", "resources", "application.yml"), "w").write("spring:\n  application:\n    name: sklep\n")
    git("add", "-A")
    git("commit", "-q", "-m", "Szkielet aplikacji", date="2026-11-20T10:00:00Z")
    ci = os.path.join(repo, "src", "main", "resources", "application-ci.yml")
    open(ci, "w", encoding="utf-8").write(f"# profil dla pipeline'u — szybki fix\ncloud:\n  aws:\n    credentials:\n      access-key: {key}\n      secret-key: {secret}\n    region:\n      static: {REG}\n")
    git("add", "-A")
    git("commit", "-q", "-m", "CI: profil z dostępem do S3 i EKS (tymczasowo)", date=T0.strftime("%Y-%m-%dT%H:%M:%SZ"))
    commit = git("rev-parse", "HEAD")
    os.remove(ci)
    git("add", "-A")
    git("commit", "-q", "-m", "Usuń profil CI", date=(T0 + dt.timedelta(minutes=95)).strftime("%Y-%m-%dT%H:%M:%SZ"))
    # 2) CloudTrail
    UA_CI, UA_AT = "aws-cli/2.31.5 md/command#s3.ls", "aws-cli/2.30.1 Python/3.12 Linux/6.8.0-kali1-amd64 exe/x86_64.kali.2025"
    recs = [ct(-60 * 24 + i * 37, 0, "s3.amazonaws.com", "ListObjects", key, CI_IP, UA_CI, {"bucketName": "sklep-artefakty"}, data=True) for i in range(6)]
    recs += [
        ct(111, 2, "sts.amazonaws.com", "GetCallerIdentity", key, ATT_IP, UA_AT),
        ct(111, 30, "iam.amazonaws.com", "ListAttachedUserPolicies", key, ATT_IP, UA_AT, {"userName": "ci-sklep"}),
        ct(112, 5, "iam.amazonaws.com", "ListRoles", key, ATT_IP, UA_AT, err="AccessDenied"),
        ct(112, 40, "s3.amazonaws.com", "ListBuckets", key, ATT_IP, UA_AT),
        ct(113, 10, "eks.amazonaws.com", "ListClusters", key, ATT_IP, UA_AT),
        ct(113, 20, "eks.amazonaws.com", "DescribeCluster", key, ATT_IP, UA_AT, {"name": "sklep-prod"}),
        ct(114, 0, "sts.amazonaws.com", "AssumeRole", key, ATT_IP, UA_AT, {"roleArn": f"arn:aws:iam::{ACC}:role/eks-deployer", "roleSessionName": "ci"},
           {"credentials": {"accessKeyId": sess, "expiration": ts(174)}}),
        ct(115, 0, "iam.amazonaws.com", "CreateAccessKey", key, ATT_IP, UA_AT, {"userName": "ci-sklep"}, err="AccessDenied"),
    ]
    files = []
    for i in range(230):
        k = f"eksport/2026-12/klienci-{i:03d}.csv"
        size = 18000 + rnd.randint(0, 9000)
        files.append((k, size))
        recs.append(ct(129 + i // 20, (i * 7) % 60, "s3.amazonaws.com", "GetObject", sess, ATT_IP, UA_AT, {"bucketName": "sklep-eksport", "key": k},
                       utype="AssumedRole", arn=f"arn:aws:sts::{ACC}:assumed-role/eks-deployer/ci", data=True) | {"additionalEventData": {"bytesTransferredOut": size}})
    recs += [
        ct(146, 0, "rds.amazonaws.com", "CreateDBSnapshot", sess, ATT_IP, UA_AT, {"dBInstanceIdentifier": "sklep-db", "dBSnapshotIdentifier": "sklep-db-kopia-1205"},
           utype="AssumedRole", arn=f"arn:aws:sts::{ACC}:assumed-role/eks-deployer/ci"),
        ct(158, 0, "rds.amazonaws.com", "ModifyDBSnapshotAttribute", sess, ATT_IP, UA_AT,
           {"dBSnapshotIdentifier": "sklep-db-kopia-1205", "attributeName": "restore", "valuesToAdd": [ATT_ACC]},
           utype="AssumedRole", arn=f"arn:aws:sts::{ACC}:assumed-role/eks-deployer/ci"),
    ]
    recs += [ct(60 + i * 41, 0, "eks.amazonaws.com", "DescribeCluster", "ASIAAPPROLE000000001", VPC_IP, "aws-sdk-java/2.38.4 sklep/2.3.0", {"name": "sklep-prod"},
                utype="AssumedRole", arn=f"arn:aws:sts::{ACC}:assumed-role/sklep-app/i-0abc") for i in range(4)]
    recs.sort(key=lambda r: r["eventTime"])
    ctd = os.path.join(work, "cloudtrail", "AWSLogs", ACC, "CloudTrail", REG, "2026", "12", "05")
    os.makedirs(ctd)
    for n in range(0, len(recs), 100):
        with gzip.open(os.path.join(ctd, f"{ACC}_CloudTrail_{REG}_20261205T{n:04d}Z_lab.json.gz"), "wt", encoding="utf-8") as f:
            json.dump({"Records": recs[n:n + 100]}, f)
    # 3) audyt EKS
    u = {"username": f"arn:aws:sts::{ACC}:assumed-role/eks-deployer/ci", "groups": ["system:authenticated"],
         "extra": {"accessKeyId": [sess], "arn": [f"arn:aws:sts::{ACC}:assumed-role/eks-deployer/ci"]}}
    audit = []
    for m, s, verb, res, ns, name, code in [(117, 0, "list", "namespaces", None, None, 200), (117, 40, "list", "secrets", "sklep", None, 200),
                                            (118, 5, "get", "secrets", "sklep", "db-credentials", 200), (118, 30, "get", "secrets", "sklep", "platnosci", 200),
                                            (119, 10, "create", "pods", "sklep", "debug", 403), (120, 0, "list", "secrets", None, None, 403)]:
        audit.append({"kind": "Event", "apiVersion": "audit.k8s.io/v1", "level": "Metadata", "stage": "ResponseComplete", "verb": verb,
                      "requestReceivedTimestamp": ts(m, s).replace("Z", ".000000Z"), "user": u, "sourceIPs": [ATT_IP], "userAgent": "kubectl/v1.35.0 (linux/amd64)",
                      "objectRef": {"resource": res, "namespace": ns, "name": name, "apiVersion": "v1"}, "responseStatus": {"code": code},
                      "annotations": {"authorization.k8s.io/decision": "allow" if code < 400 else "forbid"}})
    os.makedirs(os.path.join(work, "eks"))
    with open(os.path.join(work, "eks", "kube-apiserver-audit.log"), "w") as f:
        for a in audit:
            f.write(json.dumps(a) + "\n")
    # 4) GuardDuty
    gd = [{"detail-type": "GuardDuty Finding", "source": "aws.guardduty", "time": ts(m), "detail": {"type": t, "severity": sev, "title": title,
           "resource": {"resourceType": rt}, "service": {"eventFirstSeen": ts(fs), "action": {"remoteIpDetails": {"ipAddressV4": ATT_IP}}}}}
          for m, fs, t, sev, title, rt in [
              (127, 111, "UnauthorizedAccess:IAMUser/MaliciousIPCaller.Custom", 5.0, "Wywołania API z adresu z listy zagrożeń", "AccessKey"),
              (133, 117, "CredentialAccess:Kubernetes/MaliciousIPCaller.Custom", 5.0, "Odczyt sekretów Kubernetes z adresu z listy zagrożeń", "EKSCluster"),
              (152, 129, "Exfiltration:S3/AnomalousBehavior", 8.0, "Nietypowa liczba pobrań obiektów S3", "S3Bucket")]]
    os.makedirs(os.path.join(work, "guardduty"))
    json.dump(gd, open(os.path.join(work, "guardduty", "findings.json"), "w"))
    # 5) inwentarz danych
    inwentarz = {"sklep-eksport/eksport/2026-12/": {"opis": "eksport klientów dla partnera logistycznego", "plikow": 230, "rekordow_na_plik": 120,
                                                    "kategorie": ["imię i nazwisko", "adres", "telefon", "e-mail"]},
                 "rds:sklep-db": {"opis": "baza sklepu", "rekordow": 48213, "tabele": {"klienci": 48213, "zamowienia": 402117},
                                  "kategorie": ["imię i nazwisko", "adres", "e-mail", "PESEL (faktury VAT RR)", "historia zamówień", "skróty haseł bcrypt"]},
                 "k8s:sklep/db-credentials": {"opis": "hasło użytkownika aplikacyjnego bazy"}, "k8s:sklep/platnosci": {"opis": "klucz API operatora płatności"}}
    json.dump(inwentarz, open(os.path.join(work, "inwentarz_danych.json"), "w", encoding="utf-8"), ensure_ascii=False)
    return {"key": key, "commit": commit, "repo": repo, "files": files}


def analyze(work, gl):
    out = {}
    # gitleaks na historii
    rep = os.path.join(work, "gitleaks.json")
    r = subprocess.run([gl, "git", os.path.join(work, "sklep-backend"), "--report-format", "json", "--report-path", rep, "--no-banner", "--redact"],
                       capture_output=True, timeout=300)
    leaks = json.load(open(rep, encoding="utf-8"))
    out["gitleaks"] = [{"regula": x["RuleID"], "plik": x["File"], "commit": x["Commit"][:12], "data": x["Date"], "w_biezacym_drzewie": False} for x in leaks]
    # CloudTrail
    recs = []
    for f in sorted(glob.glob(os.path.join(work, "cloudtrail", "**", "*.json.gz"), recursive=True)):
        recs += json.load(gzip.open(f, "rt", encoding="utf-8"))["Records"]
    audit = [json.loads(l) for l in open(os.path.join(work, "eks", "kube-apiserver-audit.log"))]
    gd = json.load(open(os.path.join(work, "guardduty", "findings.json")))
    inw = json.load(open(os.path.join(work, "inwentarz_danych.json"), encoding="utf-8"))
    out["zrodla"] = {"cloudtrail": len(recs), "eks_audit": len(audit), "guardduty": len(gd), "pliki_cloudtrail": len(glob.glob(os.path.join(work, "cloudtrail", "**", "*.gz"), recursive=True))}
    ips = {}
    for r in recs:
        ips.setdefault(r["userIdentity"]["accessKeyId"], set()).add(r["sourceIPAddress"])
    key = next(k for k, v in ips.items() if len(v) > 1)
    obce = [r for r in recs if r["sourceIPAddress"] not in (CI_IP, VPC_IP)]
    first = obce[0]
    # łańcuch tożsamości: klucz → AssumeRole → sesja
    sess = [r["responseElements"]["credentials"]["accessKeyId"] for r in obce if r["eventName"] == "AssumeRole"]
    out["tozsamosci"] = {"wyciekly_klucz": key[:8] + "…", "adresy_klucza": sorted(ips[key]), "sesje_z_klucza": [s[:8] + "…" for s in sess],
                         "rola": "eks-deployer", "kubernetes_user": audit[0]["user"]["username"]}
    # oś czasu
    tl = []
    for r in obce:
        if r["eventName"] == "GetObject":
            continue
        tl.append((r["eventTime"], "CloudTrail", r["eventName"] + (" ✗ " + r["errorCode"] if r.get("errorCode") else ""), r["userIdentity"]["type"]))
    gobj = [r for r in obce if r["eventName"] == "GetObject"]
    tl.append((gobj[0]["eventTime"], "CloudTrail (data)", f"GetObject ×{len(gobj)} sklep-eksport (do {gobj[-1]['eventTime'][11:16]})", "AssumedRole"))
    for a in audit:
        tl.append((a["requestReceivedTimestamp"][:19] + "Z", "EKS audit", f"{a['verb']} {a['objectRef']['resource']}" + (f"/{a['objectRef']['name']}" if a["objectRef"].get("name") else "")
                   + (f" -n {a['objectRef']['namespace']}" if a["objectRef"].get("namespace") else " (klaster)") + f" → {a['responseStatus']['code']}", "eks-deployer"))
    for g in gd:
        tl.append((g["time"], "GuardDuty", f"{g['detail']['type']} (waga {g['detail']['severity']})", "alert"))
    tl.append((out["gitleaks"][0]["data"].replace("Z", "")[:19] + "Z" if out["gitleaks"] else ts(0), "git", "commit z kluczem w application-ci.yml", "deweloper"))
    tl.sort()
    out["os_czasu"] = [list(x) for x in tl]
    # metryki
    t = lambda s: dt.datetime.strptime(s[:19], "%Y-%m-%dT%H:%M:%S")
    commit_t = t(out["gitleaks"][0]["data"]) if out["gitleaks"] else t(ts(0))
    first_t, first_alert = t(first["eventTime"]), min(t(g["time"]) for g in gd)
    high = min(t(g["time"]) for g in gd if g["detail"]["severity"] >= 7)
    last = max(t(r["eventTime"]) for r in obce)
    out["metryki"] = {"od_commitu_do_uzycia_min": round((first_t - commit_t).total_seconds() / 60), "mttd_pierwszy_alert_min": round((first_alert - first_t).total_seconds() / 60),
                      "do_alertu_high_min": round((high - first_t).total_seconds() / 60), "czas_aktywnosci_min": round((last - first_t).total_seconds() / 60)}
    # zakres i wpływ
    bytes_out = sum(r["additionalEventData"]["bytesTransferredOut"] for r in gobj)
    eks = inw["sklep-eksport/eksport/2026-12/"]
    db = inw["rds:sklep-db"]
    share = [r for r in obce if r["eventName"] == "ModifyDBSnapshotAttribute"]
    out["wplyw"] = {"obiekty_s3": len(gobj), "bajty_s3": bytes_out, "rekordy_z_eksportu": len({r["requestParameters"]["key"] for r in gobj}) * eks["rekordow_na_plik"],
                    "snapshot_udostepniony": share[0]["requestParameters"]["valuesToAdd"] if share else [], "rekordy_bazy": db["rekordow"],
                    "kategorie": sorted(set(eks["kategorie"]) | set(db["kategorie"])), "sekrety_k8s": [a["objectRef"]["name"] for a in audit if a["verb"] == "get" and a["responseStatus"]["code"] == 200],
                    "osoby_maks": max(db["rekordow"], len(gobj) * eks["rekordow_na_plik"]),
                    "odmowy": [(r["eventName"], r["errorCode"]) for r in obce if r.get("errorCode")] + [(a["verb"] + " " + a["objectRef"]["resource"], a["responseStatus"]["code"]) for a in audit if a["responseStatus"]["code"] >= 400]}
    return out, recs, audit


def controls():
    """Czy kontrola z lekcji 24–25 zatrzymałaby krok ataku — polityki oceniane ewaluatorem z 25/02."""
    res = []
    sess_ctx = {"aws:PrincipalArn": f"arn:aws:iam::{ACC}:role/eks-deployer", "aws:SourceIp": ATT_IP, "aws:PrincipalOrgID": "o-lab25firma"}
    # 1. polityka roli eks-deployer z warunkiem sieci (role CI tylko z adresów runnerów / VPC)
    pol_trust = {"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Principal": {"AWS": f"arn:aws:iam::{ACC}:user/ci-sklep"}, "Action": "sts:AssumeRole", "Resource": "*",
                 "Condition": {"IpAddress": {"aws:SourceIp": ["10.24.8.0/24"]}}}]}
    r = {"action": "sts:AssumeRole", "resource": f"arn:aws:iam::{ACC}:role/eks-deployer", "principal": f"arn:aws:iam::{ACC}:user/ci-sklep",
         "ctx": {"aws:PrincipalArn": f"arn:aws:iam::{ACC}:user/ci-sklep", "aws:SourceIp": ATT_IP}}
    res.append(("AssumeRole z adresu atakującego", "trust policy roli z aws:SourceIp runnerów CI (25/02)", iam.authorize(r, [], [pol_trust])[0]))
    # 2. polityka bucketu: tylko z endpointu VPC
    bpol = {"Version": "2012-10-17", "Statement": [{"Effect": "Deny", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::sklep-eksport/*",
            "Condition": {"StringNotEquals": {"aws:SourceVpce": "vpce-0sklep"}}}, {"Effect": "Allow", "Principal": {"AWS": f"arn:aws:iam::{ACC}:role/eks-deployer"},
            "Action": "s3:GetObject", "Resource": "arn:aws:s3:::sklep-eksport/*"}]}
    r = {"action": "s3:GetObject", "resource": "arn:aws:s3:::sklep-eksport/eksport/x.csv", "principal": f"arn:aws:iam::{ACC}:role/eks-deployer", "ctx": sess_ctx}
    res.append(("GetObject z internetu", "polityka bucketu z aws:SourceVpce (25/05)", iam.authorize(r, [], [bpol])[0]))
    # 3. SCP: udostępnianie snapshotów RDS tylko przez rolę bezpieczeństwa
    scp = {"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Action": "*", "Resource": "*"},
           {"Effect": "Deny", "Action": ["rds:ModifyDBSnapshotAttribute", "rds:ModifyDBClusterSnapshotAttribute", "ec2:ModifySnapshotAttribute"], "Resource": "*",
            "Condition": {"ArnNotLike": {"aws:PrincipalArn": "arn:aws:iam::*:role/OrgSecurityAdmin"}}}]}
    r = {"action": "rds:ModifyDBSnapshotAttribute", "resource": "*", "principal": "x", "ctx": sess_ctx}
    res.append(("Udostępnienie snapshotu obcemu kontu", "SCP zakazująca udostępniania snapshotów (25/09)", iam.authorize(r, [{"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Action": "*", "Resource": "*"}]}], scp=scp)[0]))
    # 4. minimalna polityka roli eks-deployer (bez rds:*, bez s3 do eksportu)
    minpol = {"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Action": ["eks:DescribeCluster"], "Resource": f"arn:aws:eks:{REG}:{ACC}:cluster/sklep-prod"}]}
    for akcja, zasob, opis in [("rds:CreateDBSnapshot", "*", "CreateDBSnapshot"), ("s3:GetObject", "arn:aws:s3:::sklep-eksport/x", "GetObject eksportu")]:
        r = {"action": akcja, "resource": zasob, "principal": "x", "ctx": sess_ctx}
        res.append((opis + " przez rolę wdrożeniową", "minimalna polityka eks-deployer (25/02)", iam.authorize(r, [minpol])[0]))
    return [{"krok": a, "kontrola": b, "wynik": c} for a, b, c in res]


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2510_", dir=base)
    rnd = random.Random(2510)
    try:
        zp = os.path.join(work, "gl.zip")
        urllib.request.urlretrieve(f"https://github.com/gitleaks/gitleaks/releases/download/v{GL_V}/gitleaks_{GL_V}_windows_x64.zip", zp)
        zipfile.ZipFile(zp).extract("gitleaks.exe", work)
        os.remove(zp)
        meta = build(work, rnd)
        out, recs, audit = analyze(work, os.path.join(work, "gitleaks.exe"))
        out["kontrole"] = controls()
        out["wersje"] = {"gitleaks": GL_V}
        out["commit_z_kluczem"] = meta["commit"][:12]
    finally:
        # obiekty gita są tylko do odczytu — zdejmij atrybut i ponów usunięcie
        shutil.rmtree(work, onexc=lambda f, p, e: (os.chmod(p, 0o700), f(p)))
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
