"""Lab 25/08: reagowanie na incydent w chmurze i w kontenerze — wyciekły klucz dostępowy. Bez konta AWS.

LocalStack 4.9 (Docker) udaje konto; LocalStack Community nie ma CloudTrail, więc przed nim stoi rejestrator w stylu
CloudTrail (odwrotne proxy w Pythonie): każde wywołanie API zapisuje jako zdarzenie z eventSource, eventName,
userIdentity.accessKeyId (z nagłówka SigV4), sourceIPAddress (dwa porty = dwie sieci: firma 10.24.0.15 i obcy 203.0.113.66),
regionem, kodem błędu i wybranymi parametrami. Scenariusz: klucz użytkownika ci-legacy wycieka (np. z repozytorium);
atakujący robi rozpoznanie, tworzy własnego użytkownika z kluczem (trwałość), uruchamia instancje w 3 regionach,
otwiera SSH, tworzy rolę z zaufaniem do swojego konta (tylne drzwi), pobiera obiekty z S3. Skrypt reakcji realizuje playbook: wykrycie z
dziennika → ograniczenie (dezaktywacja kluczy, polityka Deny) → zakres (łańcuch tożsamości) → usunięcie skutków (snapshot
przed terminacją) → ocena wycieku. Część kontenerowa: przejęty kontener — docker diff, docker export z sumą SHA-256, inspect.
Uruchom (po source env.sh): python -I ns25_08_ir_lab.py [--json] [--keep-image]
"""
import hashlib
import http.client
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import threading
import time
import urllib.parse
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
IMG, NAME, LS_PORT = "localstack/localstack:4.9", "ns2508-ls", 4568
CT_IMG, CT_NAME = "alpine:3.22", "ns2508-sklep-worker"
ACC = "000000000000"
SIECI = {"firma": "10.24.0.15", "obcy": "203.0.113.66"}
TRAIL, LOCK = [], threading.Lock()


def sh(*a, t=600, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=t, input=inp)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


# ---------------- rejestrator w stylu CloudTrail ----------------
def describe(method, path, query, body, headers):
    auth = headers.get("Authorization", "")
    m = re.search(r"Credential=([A-Z0-9]+)/\d+/([a-z0-9-]+)/([a-z0-9]+)/", auth)
    key, region, svc = (m.group(1), m.group(2), m.group(3)) if m else ("-", "-", "-")
    params = dict(urllib.parse.parse_qsl(query))
    if headers.get("Content-Type", "").startswith("application/x-www-form-urlencoded"):
        params.update(urllib.parse.parse_qsl(body.decode("utf-8", "replace")))
    name = params.get("Action")
    if not name and "X-Amz-Target" in headers:
        name = headers["X-Amz-Target"].split(".")[-1]
    if not name and svc == "lambda":
        name = {"POST": "CreateFunction", "GET": "ListFunctions", "DELETE": "DeleteFunction"}.get(method, method) if "/functions" in path else method
    if not name and svc == "s3":
        parts = [p for p in path.split("?")[0].split("/") if p]
        if not parts:
            name = {"GET": "ListBuckets"}.get(method, method)
        elif len(parts) == 1:
            name = {"GET": "ListObjects", "PUT": "CreateBucket", "DELETE": "DeleteBucket", "HEAD": "HeadBucket"}.get(method, method)
        else:
            name = {"GET": "GetObject", "PUT": "PutObject", "DELETE": "DeleteObject", "HEAD": "HeadObject"}.get(method, method)
        if parts:
            params["bucketName"] = parts[0]
        if len(parts) > 1:
            params["key"] = "/".join(parts[1:])
    keep = {k: v for k, v in params.items() if k in ("UserName", "InstanceType", "GroupId", "bucketName", "key", "RoleName", "PolicyArn", "FunctionName",
                                                     "IpPermissions.1.IpRanges.1.CidrIp", "IpPermissions.1.FromPort", "MaxCount", "Status", "AccessKeyId")}
    if svc == "lambda" and method == "POST":
        try:
            keep["FunctionName"] = json.loads(body).get("FunctionName")
        except ValueError:
            pass
    return {"eventSource": f"{svc}.amazonaws.com", "eventName": name or method, "awsRegion": region, "accessKeyId": key, "requestParameters": keep}


class Recorder(BaseHTTPRequestHandler):
    siec = "firma"
    protocol_version = "HTTP/1.1"     # obsługa Expect: 100-continue (boto3 przy PutObject)

    def log_message(self, *a):
        pass

    def _proxy(self):
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        url = urllib.parse.urlsplit(self.path)
        c = http.client.HTTPConnection("127.0.0.1", LS_PORT, timeout=60)
        hdrs = {k: v for k, v in self.headers.items() if k.lower() not in ("connection", "expect")}
        c.request(self.command, self.path, body=body, headers=hdrs)
        r = c.getresponse()
        data = r.read()
        ev = describe(self.command, url.path, url.query, body, dict(self.headers))
        ev.update({"eventTime": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "sourceIPAddress": SIECI[self.siec],
                   "userAgent": self.headers.get("User-Agent", "")[:60], "status": r.status})
        if r.status >= 400:
            m = re.search(rb"<Code>([^<]+)</Code>", data) or re.search(rb'"__type":\s*"([^"]+)"', data) or re.search(rb'"Code":\s*"([^"]+)"', data)
            ev["errorCode"] = (m.group(1).decode() if m else str(r.status))[:60]
        with LOCK:
            TRAIL.append(ev)
        self.send_response(r.status)
        for k, v in r.getheaders():
            if k.lower() not in ("transfer-encoding", "connection", "content-length"):
                self.send_header(k, v)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    do_GET = do_POST = do_PUT = do_DELETE = do_HEAD = _proxy


def start_recorder(siec):
    h = type("R_" + siec, (Recorder,), {"siec": siec})
    s = ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for ch in iter(lambda: f.read(1 << 20), b""):
            h.update(ch)
    return h.hexdigest()


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2508_", dir=base)
    out = {"localstack": IMG}
    srv = []
    try:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(work, "py"), "boto3==1.44.23"],
                           capture_output=True, timeout=900)
        if r.returncode:
            raise RuntimeError("pip: " + r.stderr.decode()[-1500:])
        sys.path.insert(0, os.path.join(work, "py"))
        import boto3
        from botocore.config import Config
        sh("docker", "rm", "-f", "-v", NAME)
        code, o, e = sh("docker", "run", "-d", "--name", NAME, "--memory", "1g", "-p", f"127.0.0.1:{LS_PORT}:4566",
                        "-e", "SERVICES=iam,sts,ec2,s3", IMG, t=900)
        if code:
            raise RuntimeError(e)
        for _ in range(120):
            if "Ready." in sh("docker", "logs", NAME)[1]:
                break
            time.sleep(2)
        firma, obcy = start_recorder("firma"), start_recorder("obcy")
        srv = [firma, obcy]

        def cli(svc, siec, key, secret, region="eu-central-1"):
            port = (firma if siec == "firma" else obcy).server_address[1]
            return boto3.client(svc, endpoint_url=f"http://127.0.0.1:{port}", region_name=region, aws_access_key_id=key, aws_secret_access_key=secret,
                                config=Config(s3={"addressing_style": "path"}, retries={"max_attempts": 1}, user_agent_extra="lab"))

        # --- stan konta (administrator, sieć firmowa) ---
        adm = lambda s, reg="eu-central-1": cli(s, "firma", "test", "test", reg)   # domyślne konto LocalStack 000000000000
        iam, s3 = adm("iam"), adm("s3")
        iam.create_user(UserName="ci-legacy")
        iam.attach_user_policy(UserName="ci-legacy", PolicyArn="arn:aws:iam::aws:policy/AdministratorAccess")   # „bo CI musiało wszystko”
        k = iam.create_access_key(UserName="ci-legacy")["AccessKey"]
        leaked = (k["AccessKeyId"], k["SecretAccessKey"])
        s3.create_bucket(Bucket="sklep-dane-klientow", CreateBucketConfiguration={"LocationConstraint": "eu-central-1"})
        for i in range(25):
            s3.put_object(Bucket="sklep-dane-klientow", Key=f"eksport/klienci-{i:02d}.csv", Body=("id;email;pesel\n" + "x" * (2000 + 37 * i)).encode())
        ec2 = adm("ec2")
        vpc = ec2.create_vpc(CidrBlock="10.25.0.0/16")["Vpc"]["VpcId"]
        sg = ec2.create_security_group(GroupName="sklep-app", Description="app", VpcId=vpc)["GroupId"]
        # legalne użycie klucza przez CI (z sieci firmy)
        ci = lambda s: cli(s, "firma", *leaked)
        ci("sts").get_caller_identity()
        ci("s3").list_objects_v2(Bucket="sklep-dane-klientow")
        t_wyciek = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        # --- atak z obcej sieci ---
        at = lambda s, reg="eu-central-1": cli(s, "obcy", *leaked, reg)
        at("sts").get_caller_identity()
        at("iam").list_users()
        at("iam").list_attached_user_policies(UserName="ci-legacy")
        at("s3").list_buckets()
        at("iam").create_user(UserName="aws-support-svc")
        at("iam").attach_user_policy(UserName="aws-support-svc", PolicyArn="arn:aws:iam::aws:policy/AdministratorAccess")
        k2 = at("iam").create_access_key(UserName="aws-support-svc")["AccessKey"]
        at2 = lambda s, reg="eu-central-1": cli(s, "obcy", k2["AccessKeyId"], k2["SecretAccessKey"], reg)
        inst = {}
        for reg in ["us-east-1", "ap-southeast-1", "sa-east-1"]:
            e2 = at2("ec2", reg)
            ami = e2.describe_images()["Images"][0]["ImageId"]
            ids = [i["InstanceId"] for i in e2.run_instances(ImageId=ami, MinCount=4, MaxCount=4, InstanceType="p3.16xlarge",
                                                              BlockDeviceMappings=[{"DeviceName": "/dev/xvda", "Ebs": {"VolumeSize": 30}}])["Instances"]]
            inst[reg] = ids
        at("ec2").authorize_security_group_ingress(GroupId=sg, IpPermissions=[{"IpProtocol": "tcp", "FromPort": 22, "ToPort": 22, "IpRanges": [{"CidrIp": "0.0.0.0/0"}]}])
        # tylne drzwi: rola z zaufaniem do konta atakującego (przetrwa usunięcie kluczy)
        at2("iam").create_role(RoleName="OrganizationAccountAccessRole-backup", AssumeRolePolicyDocument=json.dumps(
            {"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Principal": {"AWS": "arn:aws:iam::999988887777:root"}, "Action": "sts:AssumeRole"}]}))
        at2("iam").attach_role_policy(RoleName="OrganizationAccountAccessRole-backup", PolicyArn="arn:aws:iam::aws:policy/AdministratorAccess")
        for i in range(0, 25, 2):
            at("s3").get_object(Bucket="sklep-dane-klientow", Key=f"eksport/klienci-{i:02d}.csv")["Body"].read()
        try:
            at("iam").delete_user(UserName="ci-legacy")      # próba zatarcia — błąd (użytkownik ma klucz i politykę)
        except Exception:
            pass
        time.sleep(1)
        # ---------------- REAKCJA ----------------
        trail = list(TRAIL)
        out["dziennik_zdarzen"] = len(trail)
        # 1) wykrycie: klucz używany z nowej sieci, pierwsze wywołanie GetCallerIdentity
        by_key = {}
        for ev in trail:
            by_key.setdefault(ev["accessKeyId"], []).append(ev)
        podejrzane = {kk: sorted({e["sourceIPAddress"] for e in v}) for kk, v in by_key.items() if len({e["sourceIPAddress"] for e in v}) > 1}
        pierwsze_obce = next(e for e in trail if e["accessKeyId"] == leaked[0] and e["sourceIPAddress"] == SIECI["obcy"])
        out["wykrycie"] = {"klucze_z_wielu_sieci": podejrzane, "pierwsze_obce_wywolanie": pierwsze_obce["eventName"],
                           "czas_od_wycieku": t_wyciek}
        # 2) zakres: łańcuch tożsamości (klucz → nowy użytkownik → jego klucz)
        obce = [e for e in trail if e["sourceIPAddress"] == SIECI["obcy"]]
        nowe_klucze = [e for e in trail if e["eventName"] == "CreateAccessKey" and e["sourceIPAddress"] == SIECI["obcy"]]
        klucze_atak = {leaked[0]} | {k2["AccessKeyId"]}
        out["zakres"] = {
            "zdarzen_z_obcej_sieci": len(obce),
            "klucze_uzyte_przez_atakujacego": len({e["accessKeyId"] for e in obce}),
            "akcje": Counter(e["eventName"] for e in obce).most_common(),
            "regiony": sorted({e["awsRegion"] for e in obce}),
            "nowi_uzytkownicy": [e["requestParameters"].get("UserName") for e in obce if e["eventName"] == "CreateUser"],
            "instancje": {reg: len(v) for reg, v in inst.items()},
            "zmiany_sg": [e["requestParameters"] for e in obce if e["eventName"] == "AuthorizeSecurityGroupIngress"],
            "role": [e["requestParameters"].get("RoleName") for e in obce if e["eventName"] == "CreateRole"],
            "obiekty_pobrane": sorted({e["requestParameters"].get("key") for e in obce if e["eventName"] == "GetObject"}),
            "bledy": [(e["eventName"], e.get("errorCode")) for e in obce if e.get("errorCode")],
        }
        # 3) ograniczenie
        t_r0 = time.time()
        ogr = []
        for user, key in [("ci-legacy", leaked[0]), ("aws-support-svc", k2["AccessKeyId"])]:
            iam.update_access_key(UserName=user, AccessKeyId=key, Status="Inactive")
            iam.put_user_policy(UserName=user, PolicyName="IR-DenyAll", PolicyDocument=json.dumps(
                {"Version": "2012-10-17", "Statement": [{"Effect": "Deny", "Action": "*", "Resource": "*"}]}))
            ogr.append(f"{user}: klucz {key[:8]}… Inactive + IR-DenyAll")
        ec2.revoke_security_group_ingress(GroupId=sg, IpPermissions=[{"IpProtocol": "tcp", "FromPort": 22, "ToPort": 22, "IpRanges": [{"CidrIp": "0.0.0.0/0"}]}])
        ogr.append(f"{sg}: usunięta reguła 22/0.0.0.0/0")
        out["ograniczenie"] = {"kroki": ogr, "sekundy": round(time.time() - t_r0, 2)}
        # weryfikacja: czy klucz po dezaktywacji działa (LocalStack nie egzekwuje IAM — sprawdzamy stan, nie odmowę)
        out["stan_kluczy"] = {u: iam.list_access_keys(UserName=u)["AccessKeyMetadata"][0]["Status"] for u in ["ci-legacy", "aws-support-svc"]}
        # 4) usunięcie skutków: snapshoty dowodowe → terminacja; usunięcie tylnych drzwi
        usun = {"snapshoty": 0, "terminowane": 0}
        for reg, ids in inst.items():
            e2 = adm("ec2", reg)
            for i in e2.describe_instances(InstanceIds=ids)["Reservations"][0]["Instances"]:
                for bdm in i.get("BlockDeviceMappings", []):
                    e2.create_snapshot(VolumeId=bdm["Ebs"]["VolumeId"], Description=f"IR-2508 dowód {i['InstanceId']}")
                    usun["snapshoty"] += 1
            e2.terminate_instances(InstanceIds=ids)
            usun["terminowane"] += len(ids)
        rola = "OrganizationAccountAccessRole-backup"
        zaufanie = iam.get_role(RoleName=rola)["Role"]["AssumeRolePolicyDocument"]
        iam.detach_role_policy(RoleName=rola, PolicyArn="arn:aws:iam::aws:policy/AdministratorAccess")
        iam.delete_role(RoleName=rola)
        iam.detach_user_policy(UserName="aws-support-svc", PolicyArn="arn:aws:iam::aws:policy/AdministratorAccess")
        iam.delete_user_policy(UserName="aws-support-svc", PolicyName="IR-DenyAll")
        iam.delete_access_key(UserName="aws-support-svc", AccessKeyId=k2["AccessKeyId"])
        iam.delete_user(UserName="aws-support-svc")
        usun["usuniety_uzytkownik"] = "aws-support-svc"
        usun["usunieta_rola"] = {"nazwa": rola, "zaufanie_do": [st["Principal"]["AWS"] for st in (zaufanie if isinstance(zaufanie, dict) else json.loads(urllib.parse.unquote(zaufanie)))["Statement"]]}
        out["usuniecie_skutkow"] = usun
        # 5) ocena wycieku i kosztów
        rozm = {o_["Key"]: o_["Size"] for o_ in s3.list_objects_v2(Bucket="sklep-dane-klientow")["Contents"]}
        pob = out["zakres"]["obiekty_pobrane"]
        out["ocena"] = {"obiekty_pobrane": len(pob), "obiekty_w_buckecie": len(rozm), "bajty_pobrane": sum(rozm[x] for x in pob),
                        "instancje_p3": sum(len(v) for v in inst.values()), "koszt_h_usd": round(sum(len(v) for v in inst.values()) * 24.48, 2)}
        # ---------------- kontener ----------------
        sh("docker", "rm", "-f", "-v", CT_NAME)
        sh("docker", "run", "-d", "--name", CT_NAME, CT_IMG, "sh", "-c", "sleep 3600")
        sh("docker", "exec", CT_NAME, "sh", "-c",
           "mkdir -p /tmp/.x && printf '#!/bin/sh\\nwhile true; do sleep 1; done\\n' > /tmp/.x/kworkerd && chmod +x /tmp/.x/kworkerd "
           "&& (nohup /tmp/.x/kworkerd >/dev/null 2>&1 &) && echo 'backdoor:x:0:0::/root:/bin/sh' >> /etc/passwd "
           "&& echo '* * * * * /tmp/.x/kworkerd' > /etc/crontabs/root && rm -f /root/.ash_history")
        time.sleep(1)
        insp = json.loads(sh("docker", "inspect", CT_NAME)[1])[0]
        diff = sh("docker", "diff", CT_NAME)[1].splitlines()
        procs = sh("docker", "top", CT_NAME, "-o", "pid,user,args")[1].splitlines()
        sh("docker", "pause", CT_NAME)          # zamrożenie procesów (izolacja bez utraty stanu)
        tarp = os.path.join(work, "kontener.tar")
        sh("docker", "export", "-o", tarp, CT_NAME)
        h = sha256(tarp)
        with tarfile.open(tarp) as tf:
            passwd = tf.extractfile("etc/passwd").read().decode()
            cron = tf.extractfile("etc/crontabs/root").read().decode()
            names = tf.getnames()
        out["kontener"] = {"obraz": insp["Config"]["Image"], "diff": diff, "procesy": procs[1:], "stan_po_pause": json.loads(sh("docker", "inspect", CT_NAME)[1])[0]["State"]["Status"],
                           "export_MB": round(os.path.getsize(tarp) / 1e6, 1), "export_sha256": h, "passwd_backdoor": "backdoor:x:0:0" in passwd,
                           "cron": cron.strip(), "plik_w_tar": "tmp/.x/kworkerd" in names}
        out["dziennik_przyklad"] = [{k_: v for k_, v in e.items() if k_ != "userAgent"} for e in obce[:4]]
    finally:
        for s in srv:
            s.shutdown()
        sh("docker", "rm", "-f", "-v", NAME)
        sh("docker", "rm", "-f", "-v", CT_NAME)
        if not keep:
            for img in [IMG, CT_IMG]:
                if img not in had:
                    sh("docker", "rmi", "-f", img)
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
