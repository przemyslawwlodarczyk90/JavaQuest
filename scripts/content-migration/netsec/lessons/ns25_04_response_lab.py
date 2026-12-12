"""Lab 25/04: automatyczna odpowiedź na znaleziska GuardDuty (EventBridge + Lambda) i reguły zgodności w stylu AWS Config.

LocalStack 4.9 (Docker) udaje konto AWS: EC2, IAM, S3, EventBridge, Lambda (funkcje w kontenerach przez gniazdo Dockera).
GuardDuty i Security Hub to usługi płatnej wersji LocalStack — znaleziska są tu publikowane do EventBridge w udokumentowanym
formacie zdarzenia „GuardDuty Finding” (w AWS robi to sama usługa; do testów służy guardduty create-sample-findings).
Reguła EventBridge: waga ≥ 7 ALBO wyłączony S3 Block Public Access → Lambda izolacja.py: izolacja instancji grupą bez reguł
+ snapshot dysków + tag, dezaktywacja klucza, przywrócenie BPA; raport do bucketu dowodów. Znaleziska niskiej wagi nie
uruchamiają akcji. Przed i po — pięć reguł zgodności (jak AWS Config managed rules) na zasobach konta.
Uruchom (po source env.sh): python -I ns25_04_response_lab.py [--json] [--keep-image]
"""
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns25_04_response_lab")
IMG, NAME, PORT = "localstack/localstack:4.9", "ns2504-ls", 4566
ACC, REG = "000000000000", "eu-central-1"
LAMBDA_IMG_PREFIX = "public.ecr.aws/lambda/python"


def sh(*a, t=600):
    r = subprocess.run(list(a), capture_output=True, timeout=t)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def finding(fid, typ, sev, resource, title):
    """Zdarzenie EventBridge w formacie GuardDuty Finding (skrócone do pól używanych przez regułę i funkcję)."""
    return {"Source": "aws.guardduty", "DetailType": "GuardDuty Finding", "Resources": [],
            "Detail": json.dumps({"schemaVersion": "2.0", "accountId": ACC, "region": REG, "partition": "aws", "id": fid,
                                  "arn": f"arn:aws:guardduty:{REG}:{ACC}:detector/lab/finding/{fid}", "type": typ, "resource": resource,
                                  "severity": sev, "title": title, "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                                  "service": {"serviceName": "guardduty", "detectorId": "lab", "count": 1, "archived": False}})}


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2504_", dir=base)
    out = {"localstack": IMG}
    try:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(work, "py"), "boto3==1.44.23"],
                           capture_output=True, timeout=900)
        if r.returncode:
            raise RuntimeError("pip: " + r.stderr.decode()[-1500:])
        sys.path.insert(0, os.path.join(work, "py"))
        import boto3
        sh("docker", "rm", "-f", NAME)
        code, o, e = sh("docker", "run", "-d", "--name", NAME, "--memory", "1500m", "-p", f"127.0.0.1:{PORT}:4566",
                        "-e", "SERVICES=events,lambda,ec2,iam,sts,s3,logs", "-e", f"DEFAULT_REGION={REG}", "-e", "LAMBDA_KEEPALIVE_MS=60000",
                        "-v", "//var/run/docker.sock:/var/run/docker.sock", IMG, t=900)
        if code:
            raise RuntimeError("docker run: " + e)
        for _ in range(120):
            if "Ready." in sh("docker", "logs", NAME)[1]:
                break
            time.sleep(2)
        kw = dict(endpoint_url=f"http://127.0.0.1:{PORT}", region_name=REG, aws_access_key_id="test", aws_secret_access_key="test")
        ec2, iam, s3, ev, lam = (boto3.client(s, **kw) for s in ["ec2", "iam", "s3", "events", "lambda"])
        # --- zasoby konta „sklep” ---
        vpc = ec2.create_vpc(CidrBlock="10.25.0.0/16")["Vpc"]["VpcId"]
        sub = ec2.create_subnet(VpcId=vpc, CidrBlock="10.25.1.0/24")["Subnet"]["SubnetId"]
        web = ec2.create_security_group(GroupName="sklep-web", Description="web", VpcId=vpc)["GroupId"]
        ec2.authorize_security_group_ingress(GroupId=web, IpPermissions=[
            {"IpProtocol": "tcp", "FromPort": 443, "ToPort": 443, "IpRanges": [{"CidrIp": "0.0.0.0/0"}]},
            {"IpProtocol": "tcp", "FromPort": 22, "ToPort": 22, "IpRanges": [{"CidrIp": "0.0.0.0/0"}]}])
        ami = ec2.describe_images()["Images"][0]["ImageId"]
        inst = []
        for nazwa, enc in [("sklep-app-1", False), ("sklep-batch-1", True)]:
            i = ec2.run_instances(ImageId=ami, MinCount=1, MaxCount=1, InstanceType="t3.medium", SubnetId=sub, SecurityGroupIds=[web],
                                  BlockDeviceMappings=[{"DeviceName": "/dev/xvda", "Ebs": {"VolumeSize": 20, "Encrypted": enc}}],
                                  TagSpecifications=[{"ResourceType": "instance", "Tags": [{"Key": "Name", "Value": nazwa}]}])["Instances"][0]["InstanceId"]
            inst.append(i)
        iam.create_user(UserName="backup-skrypt")
        key = iam.create_access_key(UserName="backup-skrypt")["AccessKey"]["AccessKeyId"]
        for b in ["sklep-eksport", "ns2504-dowody"]:
            s3.create_bucket(Bucket=b, CreateBucketConfiguration={"LocationConstraint": REG})
        s3.put_public_access_block(Bucket="sklep-eksport", PublicAccessBlockConfiguration={k: False for k in
                                   ["BlockPublicAcls", "IgnorePublicAcls", "BlockPublicPolicy", "RestrictPublicBuckets"]})
        s3.put_public_access_block(Bucket="ns2504-dowody", PublicAccessBlockConfiguration={k: True for k in
                                   ["BlockPublicAcls", "IgnorePublicAcls", "BlockPublicPolicy", "RestrictPublicBuckets"]})

        def compliance():
            """Reguły jak AWS Config managed rules — ocena zasobów konta."""
            res = []
            for g in ec2.describe_security_groups(Filters=[{"Name": "vpc-id", "Values": [vpc]}])["SecurityGroups"]:
                bad = any(p.get("FromPort") == 22 and any(rg.get("CidrIp") == "0.0.0.0/0" for rg in p.get("IpRanges", [])) for p in g["IpPermissions"])
                res.append(("restricted-ssh", g["GroupName"], not bad))
            for v in ec2.describe_volumes()["Volumes"]:
                res.append(("encrypted-volumes", v["VolumeId"], v["Encrypted"]))
            for b in ["sklep-eksport", "ns2504-dowody"]:
                c = s3.get_public_access_block(Bucket=b)["PublicAccessBlockConfiguration"]
                res.append(("s3-bucket-level-public-access-prohibited", b, all(c.values())))
            for k in iam.list_access_keys(UserName="backup-skrypt")["AccessKeyMetadata"]:
                res.append(("iam-user-unused-or-inactive-keys", k["AccessKeyId"], k["Status"] == "Inactive"))
            for i in inst:
                ii = ec2.describe_instances(InstanceIds=[i])["Reservations"][0]["Instances"][0]
                res.append(("ec2-instance-no-open-ssh", ii["InstanceId"], web not in [g["GroupId"] for g in ii["SecurityGroups"]]))
            return [{"regula": a, "zasob": b, "zgodny": c} for a, b, c in res]

        out["zgodnosc_przed"] = compliance()
        # --- Lambda i reguła EventBridge ---
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.write(os.path.join(LAB, "izolacja.py"), "izolacja.py")
        fn = lam.create_function(FunctionName="izolacja", Runtime="python3.12", Handler="izolacja.handler", Timeout=60,
                                 Role=f"arn:aws:iam::{ACC}:role/odpowiedz-na-incydenty", Code={"ZipFile": buf.getvalue()},
                                 Environment={"Variables": {"BUCKET_RAPORTOW": "ns2504-dowody"}})["FunctionArn"]
        lam.get_waiter("function_active_v2").wait(FunctionName="izolacja")
        pattern = {"source": ["aws.guardduty"], "detail-type": ["GuardDuty Finding"],
                   "$or": [{"detail": {"severity": [{"numeric": [">=", 7]}]}},
                           {"detail": {"type": [{"prefix": "Policy:S3/BucketBlockPublicAccessDisabled"}]}}]}
        ev.put_rule(Name="guardduty-odpowiedz", EventPattern=json.dumps(pattern))
        ev.put_targets(Rule="guardduty-odpowiedz", Targets=[{"Id": "izolacja", "Arn": fn}])
        out["wzorzec"] = pattern
        # test wzorca na każdym znalezisku (API TestEventPattern)
        found = [
            finding("f1-krypto", "CryptoCurrency:EC2/BitcoinTool.B!DNS", 8.0, {"resourceType": "Instance", "instanceDetails": {"instanceId": inst[0]}},
                    "EC2 odpytuje domenę związaną z kopaniem kryptowalut"),
            finding("f2-c2", "Backdoor:EC2/C&CActivity.B!DNS", 8.0, {"resourceType": "Instance", "instanceDetails": {"instanceId": inst[1]}},
                    "EC2 odpytuje domenę serwera C&C"),
            finding("f3-eksfiltracja", "Exfiltration:IAMUser/AnomalousBehavior", 8.0,
                    {"resourceType": "AccessKey", "accessKeyDetails": {"userName": "backup-skrypt", "accessKeyId": key, "userType": "IAMUser"}},
                    "Nietypowe API związane z eksfiltracją wywołane kluczem backup-skrypt"),
            finding("f4-bpa", "Policy:S3/BucketBlockPublicAccessDisabled", 2.0, {"resourceType": "S3Bucket", "s3BucketDetails": [{"name": "sklep-eksport"}]},
                    "Wyłączono Block Public Access dla bucketu"),
            finding("f5-skan", "Recon:EC2/PortProbeUnprotectedPort", 2.0, {"resourceType": "Instance", "instanceDetails": {"instanceId": inst[0]}},
                    "Skanowanie niechronionego portu 22"),
        ]
        dopasowanie = {}
        for f in found:
            event = {"id": str(uuid.uuid4()), "account": ACC, "source": f["Source"], "time": "2026-12-12T10:00:00Z", "region": REG,
                     "resources": [], "detail-type": f["DetailType"], "detail": json.loads(f["Detail"])}
            dopasowanie[json.loads(f["Detail"])["id"]] = ev.test_event_pattern(EventPattern=json.dumps(pattern), Event=json.dumps(event))["Result"]
        out["dopasowanie_wzorca"] = dopasowanie
        t0 = time.time()
        put = ev.put_events(Entries=found)
        out["put_events_bledy"] = put["FailedEntryCount"]
        # oczekiwanie na raporty funkcji
        expected = [k for k, v in dopasowanie.items() if v]
        raporty = {}
        for _ in range(180):
            for o_ in s3.list_objects_v2(Bucket="ns2504-dowody", Prefix="odpowiedzi/").get("Contents", []):
                k = o_["Key"].split("/")[-1][:-5]
                if k not in raporty:
                    raporty[k] = json.loads(s3.get_object(Bucket="ns2504-dowody", Key=o_["Key"])["Body"].read())
                    raporty[k]["po_sekundach"] = round(time.time() - t0, 1)
            if all(k in raporty for k in expected):
                break
            time.sleep(1)
        out["raporty"] = raporty
        out["bez_akcji"] = [k for k in dopasowanie if k not in raporty]
        # weryfikacja stanu
        stan = {}
        for i in inst:
            ii = ec2.describe_instances(InstanceIds=[i])["Reservations"][0]["Instances"][0]
            sgs = [g["GroupId"] for g in ii["SecurityGroups"]]
            sg = ec2.describe_security_groups(GroupIds=sgs)["SecurityGroups"]
            stan[i] = {"stan": ii["State"]["Name"], "grupy": [g["GroupName"] for g in sg], "reguly_wejscia": sum(len(g["IpPermissions"]) for g in sg),
                       "reguly_wyjscia": sum(len(g["IpPermissionsEgress"]) for g in sg), "tagi": {t["Key"]: t["Value"] for t in ii.get("Tags", [])}}
        out["instancje"] = stan
        out["snapshoty"] = [{"id": s["SnapshotId"], "opis": s["Description"]} for s in ec2.describe_snapshots(OwnerIds=["self"])["Snapshots"]
                            if s["Description"].startswith("Dowód")]
        out["klucz"] = iam.list_access_keys(UserName="backup-skrypt")["AccessKeyMetadata"][0]["Status"]
        out["zgodnosc_po"] = compliance()
        out["logi_lambdy"] = [l for l in sh("docker", "logs", NAME)[1].splitlines() if "izolacja" in l.lower()][-3:]
    finally:
        sh("docker", "rm", "-f", NAME)
        for line in sh("docker", "ps", "-a", "--format", "{{.Names}}")[1].split():
            if line.startswith(NAME):
                sh("docker", "rm", "-f", line)
        if not keep:
            for img in sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split():
                if img not in had and (img == IMG or img.startswith(LAMBDA_IMG_PREFIX)):
                    sh("docker", "rmi", "-f", img)
            sh("docker", "image", "prune", "-f")
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
