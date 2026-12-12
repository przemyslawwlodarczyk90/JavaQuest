"""Lab 25/04 — funkcja Lambda automatycznej odpowiedzi na znaleziska GuardDuty (wywoływana przez regułę EventBridge).

Typy znalezisk i akcje (zgodnie z zaleceniami AWS dla GuardDuty, w wersji „ogranicz, zachowaj dowody, powiadom”):
- EC2 (CryptoCurrency, Backdoor, Trojan, UnauthorizedAccess:EC2…): izolująca grupa bezpieczeństwa bez reguł, snapshot dysków,
  tag z identyfikatorem znaleziska — NIE wyłączamy instancji (pamięć to dowód).
- IAMUser z kluczem dostępowym (…/AnomalousBehavior, InstanceCredentialExfiltration dla użytkownika): dezaktywacja klucza.
- Policy:S3/BucketBlockPublicAccessDisabled: przywrócenie S3 Block Public Access.
Każda akcja jest zapisywana jako raport JSON do bucketu dowodów.
"""
import datetime
import json
import os

import boto3

KW = {"endpoint_url": os.environ.get("AWS_ENDPOINT_URL")} if os.environ.get("AWS_ENDPOINT_URL") else {}
ec2 = boto3.client("ec2", **KW)
iam = boto3.client("iam", **KW)
s3 = boto3.client("s3", **KW)
RAPORTY = os.environ.get("BUCKET_RAPORTOW", "ns2504-dowody")


def izoluj_ec2(f):
    iid = f["resource"]["instanceDetails"]["instanceId"]
    inst = ec2.describe_instances(InstanceIds=[iid])["Reservations"][0]["Instances"][0]
    vpc = inst["VpcId"]
    stare = [g["GroupId"] for g in inst.get("SecurityGroups", [])]
    nazwa = "kwarantanna-" + vpc
    ist = ec2.describe_security_groups(Filters=[{"Name": "group-name", "Values": [nazwa]}, {"Name": "vpc-id", "Values": [vpc]}])["SecurityGroups"]
    if ist:
        sg = ist[0]["GroupId"]
    else:
        sg = ec2.create_security_group(GroupName=nazwa, Description="Izolacja incydentu - brak ruchu", VpcId=vpc)["GroupId"]
        # domyślna reguła wyjścia 0.0.0.0/0 — usuwamy, by grupa nie przepuszczała niczego
        ec2.revoke_security_group_egress(GroupId=sg, IpPermissions=[{"IpProtocol": "-1", "IpRanges": [{"CidrIp": "0.0.0.0/0"}]}])
    ec2.modify_instance_attribute(InstanceId=iid, Groups=[sg])
    snaps = []
    for bdm in inst.get("BlockDeviceMappings", []):
        vol = bdm["Ebs"]["VolumeId"]
        snaps.append(ec2.create_snapshot(VolumeId=vol, Description=f"Dowód {f['id']} {iid}")["SnapshotId"])
    ec2.create_tags(Resources=[iid], Tags=[{"Key": "incydent", "Value": f["id"]}, {"Key": "stan", "Value": "izolowana"}])
    return {"akcja": "izolacja EC2", "instancja": iid, "stare_sg": stare, "nowa_sg": sg, "snapshoty": snaps}


def dezaktywuj_klucz(f):
    ak = f["resource"]["accessKeyDetails"]
    iam.update_access_key(UserName=ak["userName"], AccessKeyId=ak["accessKeyId"], Status="Inactive")
    return {"akcja": "dezaktywacja klucza", "uzytkownik": ak["userName"], "klucz": ak["accessKeyId"]}


def przywroc_bpa(f):
    b = f["resource"]["s3BucketDetails"][0]["name"]
    s3.put_public_access_block(Bucket=b, PublicAccessBlockConfiguration={k: True for k in
                               ["BlockPublicAcls", "IgnorePublicAcls", "BlockPublicPolicy", "RestrictPublicBuckets"]})
    return {"akcja": "przywrócenie Block Public Access", "bucket": b}


def handler(event, context):
    f = event["detail"]
    typ, rt = f["type"], f["resource"]["resourceType"]
    if rt == "Instance":
        wynik = izoluj_ec2(f)
    elif rt == "AccessKey":
        wynik = dezaktywuj_klucz(f)
    elif rt == "S3Bucket" and typ.startswith("Policy:S3/BucketBlockPublicAccessDisabled"):
        wynik = przywroc_bpa(f)
    else:
        wynik = {"akcja": "tylko powiadomienie"}
    wynik.update({"znalezisko": f["id"], "typ": typ, "waga": f["severity"],
                  "czas": datetime.datetime.now(datetime.timezone.utc).isoformat()})
    s3.put_object(Bucket=RAPORTY, Key=f"odpowiedzi/{f['id']}.json", Body=json.dumps(wynik).encode())
    return wynik
