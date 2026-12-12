"""Lab 25/05: bezpieczeństwo danych w S3 — publiczne zasoby, presigned URL, KMS i wykrywanie danych wrażliwych.

LocalStack 4.9 (Docker) z S3_SKIP_SIGNATURE_VALIDATION=0 — podpisy SigV4 i wygasanie presigned URL są naprawdę sprawdzane;
KMS — prawdziwe szyfrowanie kopertowe (GenerateDataKey + AES-256-GCM po stronie klienta) i crypto-shredding (DisableKey).
Ocena dostępu publicznego: ewaluator polityk z lekcji 25/02 + logika S3 Block Public Access i ACL (jak IAM Access Analyzer
i Security Hub S3.2/S3.3/S3.8). Wykrywanie danych wrażliwych jak Amazon Macie (managed data identifiers), z polskimi
identyfikatorami walidowanymi sumami kontrolnymi: PESEL, NIP, IBAN PL (mod 97), karty płatnicze (Luhn), e-mail, telefon.
Dane osobowe są wygenerowane (fikcyjne, ale z poprawnymi sumami kontrolnymi).
Uruchom (po source env.sh): python -I ns25_05_data_lab.py [--json] [--keep-image]
"""
import base64
import csv
import importlib.util
import io
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
IMG, NAME, PORT, REG, ACC = "localstack/localstack:4.9", "ns2505-ls", 4567, "eu-central-1", "000000000000"
spec = importlib.util.spec_from_file_location("iamlab", os.path.join(HERE, "ns25_02_iam_lab.py"))
iamlab = importlib.util.module_from_spec(spec)
spec.loader.exec_module(iamlab)


def sh(*a, t=600):
    r = subprocess.run(list(a), capture_output=True, timeout=t)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


# ---------------- generator i detektor danych wrażliwych ----------------
def pesel(rnd):
    y, m, d = rnd.randint(1950, 2005), rnd.randint(1, 12), rnd.randint(1, 28)
    mm = m + (20 if y >= 2000 else 0)
    s = f"{y % 100:02d}{mm:02d}{d:02d}{rnd.randint(0, 9999):04d}"
    w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]
    return s + str((10 - sum(int(c) * k for c, k in zip(s, w)) % 10) % 10)


def pesel_ok(s):
    w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]
    if not re.fullmatch(r"\d{11}", s):
        return False
    m = int(s[2:4]) % 20
    return 1 <= m <= 12 and 1 <= int(s[4:6]) <= 31 and (10 - sum(int(c) * k for c, k in zip(s, w)) % 10) % 10 == int(s[10])


def nip(rnd):
    while True:
        s = f"{rnd.randint(100, 999)}{rnd.randint(0, 999999):06d}"
        c = sum(int(a) * b for a, b in zip(s, [6, 5, 7, 2, 3, 4, 5, 6, 7])) % 11
        if c != 10:
            return s + str(c)


def nip_ok(s):
    s = s.replace("-", "")
    if not re.fullmatch(r"\d{10}", s):
        return False
    c = sum(int(a) * b for a, b in zip(s, [6, 5, 7, 2, 3, 4, 5, 6, 7])) % 11
    return c != 10 and c == int(s[9])


def iban(rnd):
    bban = f"{rnd.randint(10000000, 99999999)}{rnd.randint(0, 10**16 - 1):016d}"
    chk = 98 - int(bban + "252100") % 97   # P=25, L=21, „00”
    return f"PL{chk:02d}{bban}"


def iban_ok(s):
    s = s.replace(" ", "")
    if not re.fullmatch(r"PL\d{26}", s):
        return False
    r = s[4:] + s[:4]
    return int("".join(str(int(ch, 36)) for ch in r)) % 97 == 1


def luhn(rnd, prefix="4"):
    n = prefix + "".join(str(rnd.randint(0, 9)) for _ in range(14))
    # cyfra kontrolna: od prawej (z miejscem na nią) podwajamy co drugą cyfrę — pozycje nieparzyste
    t = sum((int(d) * 2 - 9 if int(d) * 2 > 9 else int(d) * 2) if i % 2 else int(d) for i, d in enumerate(reversed(n + "0")))
    return n + str((10 - t % 10) % 10)


def luhn_ok(s):
    s = s.replace(" ", "").replace("-", "")
    if not re.fullmatch(r"\d{13,19}", s):
        return False
    t = sum(int(d) if i % 2 == 0 else (int(d) * 2 - 9 if int(d) * 2 > 9 else int(d) * 2) for i, d in enumerate(reversed(s)))
    return t % 10 == 0


DETEKTORY = {
    "PESEL": (r"(?<!\d)\d{11}(?!\d)", pesel_ok),
    "NIP": (r"(?<!\d)\d{3}-?\d{3}-?\d{2}-?\d{2}(?!\d)", nip_ok),
    "IBAN_PL": (r"PL\d{26}", iban_ok),
    "KARTA": (r"(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)", luhn_ok),
    "EMAIL": (r"[\w.+-]+@[\w-]+\.[\w.]+", lambda s: True),
    "TELEFON": (r"(?<!\d)(?:\+48 ?)?\d{3} ?\d{3} ?\d{3}(?!\d)", lambda s: True),
}


def skanuj(text):
    res = {}
    for name, (rx, ok) in DETEKTORY.items():
        cand = re.findall(rx, text)
        res[name] = {"kandydaci": len(cand), "potwierdzone": sum(1 for c in cand if ok(c))}
    return res


def dane(rnd, n):
    rows = [["imie", "nazwisko", "pesel", "email", "telefon", "iban", "karta", "kwota"]]
    imiona, nazw = ["Anna", "Piotr", "Kasia", "Marek", "Ola", "Tomasz"], ["Nowak", "Kowalski", "Wiśniewska", "Wójcik", "Lewandowski"]
    for i in range(n):
        rows.append([rnd.choice(imiona), rnd.choice(nazw), pesel(rnd), f"klient{i}@example.com", f"+48 {rnd.randint(500, 799)} {rnd.randint(100, 999)} {rnd.randint(100, 999)}",
                     iban(rnd), luhn(rnd), f"{rnd.randint(10, 999)}.{rnd.randint(0, 99):02d}"])
    s = io.StringIO()
    csv.writer(s).writerows(rows)
    return s.getvalue()


# ---------------- ocena dostępu publicznego ----------------
BPA_KEYS = ["BlockPublicAcls", "IgnorePublicAcls", "BlockPublicPolicy", "RestrictPublicBuckets"]
OGRANICZAJACE = {"aws:SourceVpce", "aws:SourceVpc", "aws:PrincipalOrgID", "aws:PrincipalAccount", "aws:SourceAccount", "aws:SourceIp", "aws:SourceArn"}


def policy_public(pol):
    """Jak Access Analyzer/S3: Allow dla Principal "*" bez warunku ograniczającego do konkretnej sieci lub organizacji."""
    if not pol:
        return False
    for st in iamlab.as_list(pol["Statement"]):
        pr = st.get("Principal")
        star = pr == "*" or (isinstance(pr, dict) and "*" in iamlab.as_list(pr.get("AWS", [])))
        keys = {k for op in (st.get("Condition") or {}).values() for k in op}
        if st["Effect"] == "Allow" and star and not (keys & OGRANICZAJACE):
            return True
    return False


def cross_account(pol):
    if not pol:
        return []
    out = []
    for st in iamlab.as_list(pol["Statement"]):
        pr = st.get("Principal")
        for p in iamlab.as_list(pr.get("AWS", [])) if isinstance(pr, dict) else []:
            m = re.match(r"arn:aws:iam::(\d{12}):", p) or re.match(r"^(\d{12})$", p)
            if st["Effect"] == "Allow" and m and m.group(1) != ACC:
                out.append(m.group(1))
    return out


def anon_can_read(bucket, key, pol, acl_public, bpa):
    """Czy anonimowy GET przejdzie — logika ewaluacji z polityką bucketu, ACL i BPA (RestrictPublicBuckets, IgnorePublicAcls)."""
    req = {"action": "s3:GetObject", "resource": f"arn:aws:s3:::{bucket}/{key}", "principal": "*",
           "ctx": {"aws:SecureTransport": "true", "aws:SourceIp": "203.0.113.7"}}
    via_policy = False
    if pol and not (bpa.get("RestrictPublicBuckets") and policy_public(pol)):
        via_policy = iamlab.effect([pol], req, True) == "Allow" and iamlab.effect([pol], req, True) != "Deny"
    via_acl = acl_public and not bpa.get("IgnorePublicAcls")
    return via_policy or via_acl


def main():
    """Proces nadrzędny: katalog roboczy i sprzątanie (biblioteki .pyd blokują pliki na Windows, więc praca w procesie potomnym)."""
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2505_", dir=base)
    try:
        r = subprocess.run([sys.executable, "-I", os.path.abspath(__file__), "--worker", work, *[a for a in sys.argv[1:] if a == "--keep-image"]],
                           capture_output=True, timeout=3600)
        if r.returncode:
            raise SystemExit(r.stderr.decode("utf-8", "replace")[-3000:])
        out = json.loads(r.stdout.decode("utf-8"))
    finally:
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


def worker(work):
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    out = {"localstack": IMG}
    rnd = random.Random(2505)
    try:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(work, "py"),
                            "boto3==1.44.23", "cryptography==51.0.1"], capture_output=True, timeout=900)
        if r.returncode:
            raise RuntimeError("pip: " + r.stderr.decode()[-1500:])
        sys.path.insert(0, os.path.join(work, "py"))
        import boto3
        from botocore.config import Config
        sh("docker", "rm", "-f", NAME)
        code, o, e = sh("docker", "run", "-d", "--name", NAME, "--memory", "1g", "-p", f"127.0.0.1:{PORT}:4566", "-e", "SERVICES=s3,kms,sts,iam",
                        "-e", "S3_SKIP_SIGNATURE_VALIDATION=0", "-e", f"DEFAULT_REGION={REG}", IMG, t=900)
        if code:
            raise RuntimeError("docker run: " + e)
        for _ in range(120):
            if "Ready." in sh("docker", "logs", NAME)[1]:
                break
            time.sleep(2)
        ep = f"http://127.0.0.1:{PORT}"
        kw = dict(endpoint_url=ep, region_name=REG, aws_access_key_id="test", aws_secret_access_key="test")
        s3 = boto3.client("s3", config=Config(signature_version="s3v4", s3={"addressing_style": "path"}), **kw)
        kms = boto3.client("kms", **kw)
        # --- buckety sklepu ---
        csv_klienci = dane(rnd, 400)
        logi = "\n".join(f"2026-12-0{rnd.randint(1, 9)} GET /zamowienia/Z-{rnd.randint(1000, 9999)} 200 klient{rnd.randint(1, 400)}@example.com "
                         f"10.25.{rnd.randint(0, 9)}.{rnd.randint(1, 254)} id={rnd.randint(10**10, 10**11 - 1)}" for _ in range(600))
        szum = "\n".join(f"zamówienie {rnd.randint(10**10, 10**11 - 1)} paczka {rnd.randint(10**15, 10**16 - 1)} waga {rnd.randint(1, 30)} kg" for _ in range(300))
        cfg = {
            "sklep-faktury": {"pliki": {"2026/12/faktura-1.txt": f"Faktura dla NIP {nip(rnd)} kwota 1230.00\nKonto: {iban(rnd)}\n"},
                              "polityka": {"Version": "2012-10-17", "Statement": [{"Sid": "TylkoTLS", "Effect": "Deny", "Principal": "*", "Action": "s3:*",
                                           "Resource": ["arn:aws:s3:::sklep-faktury", "arn:aws:s3:::sklep-faktury/*"],
                                           "Condition": {"Bool": {"aws:SecureTransport": "false"}}}]},
                              "acl_public": False, "szyfrowanie": "aws:kms", "bpa": True},
            "sklep-cdn": {"pliki": {"img/logo.svg": "<svg/>", "css/app.css": "body{}"},
                          "polityka": {"Version": "2012-10-17", "Statement": [{"Sid": "TylkoCloudFront", "Effect": "Allow",
                                       "Principal": {"Service": "cloudfront.amazonaws.com"}, "Action": "s3:GetObject", "Resource": "arn:aws:s3:::sklep-cdn/*",
                                       "Condition": {"StringEquals": {"aws:SourceArn": f"arn:aws:cloudfront::{ACC}:distribution/E2LAB2505"}}}]},
                          "acl_public": False, "szyfrowanie": "AES256", "bpa": True},
            "sklep-eksport-tmp": {"pliki": {"eksport/klienci-2026-12.csv": csv_klienci, "eksport/README.txt": "eksport dla partnera, usunąć po tygodniu"},
                                  "polityka": {"Version": "2012-10-17", "Statement": [{"Sid": "DlaPartnera", "Effect": "Allow", "Principal": "*",
                                               "Action": "s3:GetObject", "Resource": "arn:aws:s3:::sklep-eksport-tmp/*"}]},
                                  "acl_public": True, "szyfrowanie": None, "bpa": False},
            "sklep-backup": {"pliki": {"db/dump-2026-12-01.sql.gz.txt": "-- zrzut bazy (atrapa)\n" + csv_klienci[:5000]},
                             "polityka": {"Version": "2012-10-17", "Statement": [{"Sid": "KontoDR", "Effect": "Allow",
                                          "Principal": {"AWS": "arn:aws:iam::444455556666:root"}, "Action": "s3:*",
                                          "Resource": ["arn:aws:s3:::sklep-backup", "arn:aws:s3:::sklep-backup/*"]}]},
                             "acl_public": False, "szyfrowanie": "AES256", "bpa": True},
            "sklep-logi": {"pliki": {"app/access-2026-12.log": logi, "app/paczki.log": szum}, "polityka": None, "acl_public": False, "szyfrowanie": None, "bpa": True},
        }
        for b, c in cfg.items():
            s3.create_bucket(Bucket=b, CreateBucketConfiguration={"LocationConstraint": REG})
            s3.put_public_access_block(Bucket=b, PublicAccessBlockConfiguration={k: c["bpa"] for k in BPA_KEYS})
            if c["polityka"]:
                s3.put_bucket_policy(Bucket=b, Policy=json.dumps(c["polityka"]))
            if c["szyfrowanie"]:
                s3.put_bucket_encryption(Bucket=b, ServerSideEncryptionConfiguration={"Rules": [{"ApplyServerSideEncryptionByDefault": {"SSEAlgorithm": c["szyfrowanie"]}}]})
            for k, v in c["pliki"].items():
                s3.put_object(Bucket=b, Key=k, Body=v.encode("utf-8"), **({"ACL": "public-read"} if c["acl_public"] else {}))

        def ocena(bucket):
            try:
                pol = json.loads(s3.get_bucket_policy(Bucket=bucket)["Policy"])
            except s3.exceptions.ClientError:
                pol = None
            bpa = s3.get_public_access_block(Bucket=bucket)["PublicAccessBlockConfiguration"]
            try:
                enc = s3.get_bucket_encryption(Bucket=bucket)["ServerSideEncryptionConfiguration"]["Rules"][0]["ApplyServerSideEncryptionByDefault"]["SSEAlgorithm"]
            except s3.exceptions.ClientError:
                enc = "brak konfiguracji (domyślnie SSE-S3 od 2023)"
            objs = s3.list_objects_v2(Bucket=bucket).get("Contents", [])
            acl_pub = any(any(g["Grantee"].get("URI", "").endswith("AllUsers") for g in s3.get_object_acl(Bucket=bucket, Key=o_["Key"])["Grants"]) for o_ in objs)
            tls = any(st["Effect"] == "Deny" and (st.get("Condition") or {}).get("Bool", {}).get("aws:SecureTransport") == "false"
                      for st in iamlab.as_list((pol or {"Statement": []})["Statement"]))
            wraz = {}
            for o_ in objs:
                body = s3.get_object(Bucket=bucket, Key=o_["Key"])["Body"].read().decode("utf-8", "replace")
                for k, v in skanuj(body).items():
                    wraz.setdefault(k, {"kandydaci": 0, "potwierdzone": 0})
                    wraz[k]["kandydaci"] += v["kandydaci"]
                    wraz[k]["potwierdzone"] += v["potwierdzone"]
            anon = any(anon_can_read(bucket, o_["Key"], pol, acl_pub, bpa) for o_ in objs)
            wrazliwe = sum(v["potwierdzone"] for k, v in wraz.items() if k in ("PESEL", "IBAN_PL", "KARTA", "NIP"))
            return {"bucket": bucket, "bpa_wszystkie": all(bpa.values()), "polityka_publiczna": policy_public(pol), "acl_publiczne": acl_pub,
                    "anonimowy_odczyt": anon, "inne_konta": cross_account(pol), "wymuszone_tls": tls, "szyfrowanie": enc, "obiekty": len(objs),
                    "dane_wrazliwe": wraz, "wrazliwych_potwierdzonych": wrazliwe,
                    "ryzyko": "KRYTYCZNE" if anon and wrazliwe else ("WYSOKIE" if anon or (cross_account(pol) and wrazliwe) else ("ŚREDNIE" if wrazliwe and not tls else "NISKIE"))}

        out["przed"] = [ocena(b) for b in cfg]
        # test BPA BlockPublicPolicy: po włączeniu nie da się wgrać publicznej polityki (sprawdzane przez LocalStack?)
        # --- naprawa: BPA + usunięcie ACL i polityki publicznej + szyfrowanie ---
        b = "sklep-eksport-tmp"
        s3.put_public_access_block(Bucket=b, PublicAccessBlockConfiguration={k: True for k in BPA_KEYS})
        s3.delete_bucket_policy(Bucket=b)
        for o_ in s3.list_objects_v2(Bucket=b).get("Contents", []):
            s3.put_object_acl(Bucket=b, Key=o_["Key"], ACL="private")
        s3.put_bucket_encryption(Bucket=b, ServerSideEncryptionConfiguration={"Rules": [{"ApplyServerSideEncryptionByDefault": {"SSEAlgorithm": "aws:kms"}}]})
        pol_tls = {"Version": "2012-10-17", "Statement": [{"Sid": "TylkoTLS", "Effect": "Deny", "Principal": "*", "Action": "s3:*",
                   "Resource": [f"arn:aws:s3:::{b}", f"arn:aws:s3:::{b}/*"], "Condition": {"Bool": {"aws:SecureTransport": "false"}}}]}
        s3.put_bucket_policy(Bucket=b, Policy=json.dumps(pol_tls))
        out["po"] = [ocena(x) for x in cfg]
        # --- presigned URL: prawdziwa weryfikacja podpisu i czasu w LocalStack ---
        key = "eksport/klienci-2026-12.csv"

        def get(url):
            try:
                with urllib.request.urlopen(url, timeout=10) as resp:
                    return resp.status, len(resp.read())
            except urllib.error.HTTPError as he:
                body = he.read().decode("utf-8", "replace")
                return he.code, (re.search(r"<Code>([^<]+)</Code>", body) or [None, body[:60]])[1]

        u60 = s3.generate_presigned_url("get_object", Params={"Bucket": b, "Key": key}, ExpiresIn=60)
        u2 = s3.generate_presigned_url("get_object", Params={"Bucket": b, "Key": key}, ExpiresIn=2)
        podrobiony = u60.replace(urllib.parse.quote(key, safe="/"), urllib.parse.quote("eksport/README.txt", safe="/"))
        q = urllib.parse.parse_qs(urllib.parse.urlparse(u60).query)
        # uwaga: LocalStack Community nie egzekwuje odmowy dostępu anonimowego ani limitu 7 dni — to ocenia ewaluator powyżej
        presign = {"waznosc_60s": get(u60), "inny_obiekt_tym_podpisem": get(podrobiony)}
        time.sleep(4)
        presign["po_wygasnieciu"] = get(u2)
        presign["parametry"] = {k: v[0][:40] for k, v in q.items() if k.startswith("X-Amz")}
        out["presigned"] = presign
        # --- KMS: szyfrowanie kopertowe i crypto-shredding ---
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        kid = kms.create_key(Description="klucz danych eksportu")["KeyMetadata"]["KeyId"]
        dk = kms.generate_data_key(KeyId=kid, KeySpec="AES_256")
        nonce = os.urandom(12)
        ct = AESGCM(dk["Plaintext"]).encrypt(nonce, csv_klienci.encode(), b"sklep-eksport")
        blob = dk["CiphertextBlob"]
        del dk
        s3.put_object(Bucket=b, Key="eksport/klienci.enc", Body=nonce + ct, Metadata={"zaszyfrowany-klucz": base64.b64encode(blob).decode()})
        obj = s3.get_object(Bucket=b, Key="eksport/klienci.enc")
        data, ekey = obj["Body"].read(), base64.b64decode(obj["Metadata"]["zaszyfrowany-klucz"])
        pt = kms.decrypt(CiphertextBlob=ekey)["Plaintext"]
        ok = AESGCM(pt).decrypt(data[:12], data[12:], b"sklep-eksport").decode() == csv_klienci
        skan_szyfr = skanuj(data.decode("latin-1"))
        kms.disable_key(KeyId=kid)
        try:
            kms.decrypt(CiphertextBlob=ekey)
            po_wylaczeniu = "odszyfrowano"
        except Exception as ex:
            po_wylaczeniu = type(ex).__name__ + ": " + str(ex)[:90]
        try:
            kms.schedule_key_deletion(KeyId=kid, PendingWindowInDays=3)
            min_okno = "przyjęto 3 dni"
        except Exception as ex:
            min_okno = str(ex)[:120]
        out["kms"] = {"rozmiar_jawny": len(csv_klienci), "rozmiar_szyfr": len(data), "odszyfrowanie_ok": ok,
                      "wykrycia_w_szyfrogramie": sum(v["potwierdzone"] for k, v in skan_szyfr.items() if k in ("PESEL", "IBAN_PL", "KARTA")),
                      "decrypt_po_disable": po_wylaczeniu, "usuniecie_3_dni": min_okno}
        out["detektor_test"] = {"pesel_dobry": pesel_ok(pesel(random.Random(1))), "pesel_zly": pesel_ok("12345678901"),
                                "iban_dobry": iban_ok(iban(random.Random(2))), "karta_dobra": luhn_ok(luhn(random.Random(3))), "karta_zla": luhn_ok("4111111111111112")}
    finally:
        sh("docker", "rm", "-f", NAME)
        if not keep and IMG not in had:
            sh("docker", "rmi", "-f", IMG)
            sh("docker", "image", "prune", "-f")
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    if "--worker" in sys.argv:
        worker(sys.argv[sys.argv.index("--worker") + 1])
    else:
        main()
