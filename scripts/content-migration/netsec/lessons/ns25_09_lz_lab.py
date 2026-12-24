"""Lab 25/09: landing zone i guardrails — organizacja AWS dla firmy z 3 zespołami produktowymi i 10 SCP z testami.

Czysty Python, bez konta AWS. Ewaluator polityk z lekcji 25/02 + dziedziczenie SCP w drzewie Organizations zgodnie z
dokumentacją: na KAŻDYM poziomie ścieżki root → OU → konto musi istnieć Allow (domyślnie FullAWSAccess), jawne Deny na
dowolnym poziomie wygrywa; konto zarządzające nie podlega SCP. Do tego RCP (polityki kontroli zasobów) ograniczające dostęp
do zasobów organizacji. Każda SCP ma uzasadnienie i przypadki testowe (pozytywne i negatywne) w różnych kontach;
sprawdzane są też limity AWS: rozmiar polityki (10 240 znaków bez białych znaków) i maks. 10 SCP na cel.
Uruchom: python -I ns25_09_lz_lab.py [--json]
"""
import importlib.util
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("iamlab", os.path.join(HERE, "ns25_02_iam_lab.py"))
iam = importlib.util.module_from_spec(spec)
spec.loader.exec_module(iam)
ORG = "o-lab25firma"

# ---------------- struktura organizacji ----------------
OU = {  # ścieżka → konta (nazwa: id)
    "Root/Security": {"log-archive": "111100000001", "security-tooling": "111100000002"},
    "Root/Infrastructure": {"network": "111100000003", "shared-services": "111100000004"},
    "Root/Workloads/Prod": {"sklep-prod": "222200000001", "platnosci-prod": "222200000002", "magazyn-prod": "222200000003"},
    "Root/Workloads/NonProd": {"sklep-dev": "333300000001", "platnosci-dev": "333300000002", "magazyn-dev": "333300000003"},
    "Root/Sandbox": {"sandbox-anna": "444400000001", "sandbox-piotr": "444400000002"},
    "Root/Suspended": {"stary-projekt": "555500000001"},
}
MGMT = "999900000000"
REGIONY_UE = ["eu-central-1", "eu-west-1"]
GLOBALNE = ["iam:*", "sts:*", "organizations:*", "support:*", "cloudfront:*", "route53:*", "budgets:*", "waf:*", "wafv2:*", "globalaccelerator:*",
            "health:*", "account:*", "aws-portal:*", "ce:*", "sso:*", "trustedadvisor:*", "shield:*"]
ROLA_BEZP = "arn:aws:iam::*:role/OrgSecurityAdmin"
ROLA_IAC = "arn:aws:iam::*:role/OrgIaCPipeline"


def P(*st):
    return {"Version": "2012-10-17", "Statement": list(st)}


SCP = {
    "SCP-01-ZostanWOrganizacji": (P({"Sid": "BezWyjscia", "Effect": "Deny", "Action": "organizations:LeaveOrganization", "Resource": "*"}),
                                  "Konto nie może opuścić organizacji — straciłoby wszystkie guardrails i trafiło poza nadzór."),
    "SCP-02-ChronUslugiBezpieczenstwa": (P({"Sid": "ChronLogowanieIWykrywanie", "Effect": "Deny", "Action": [
        "cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail", "cloudtrail:PutEventSelectors",
        "guardduty:DeleteDetector", "guardduty:DisassociateFromMasterAccount", "guardduty:DisassociateFromAdministratorAccount", "guardduty:UpdateDetector",
        "config:StopConfigurationRecorder", "config:DeleteConfigurationRecorder", "config:DeleteDeliveryChannel",
        "securityhub:DisableSecurityHub", "securityhub:DisassociateFromAdministratorAccount", "access-analyzer:DeleteAnalyzer"],
        "Resource": "*", "Condition": {"ArnNotLike": {"aws:PrincipalArn": ROLA_BEZP}}}),
        "Zespoły nie wyłączą logowania i wykrywania (atakujący z ich uprawnieniami też nie) — tylko rola zespołu bezpieczeństwa."),
    "SCP-03-TylkoRegionyUE": (P({"Sid": "RegionyUE", "Effect": "Deny", "NotAction": GLOBALNE, "Resource": "*",
                                 "Condition": {"StringNotEquals": {"aws:RequestedRegion": REGIONY_UE}, "ArnNotLike": {"aws:PrincipalArn": ROLA_BEZP}}}),
                              "Dane i zasoby tylko w UE (RODO, umowy); atakujący nie uruchomi koparek w 15 regionach (25/03, 25/08). Wyjątek dla usług globalnych."),
    "SCP-04-BezUzytkownikaRoot": (P({"Sid": "BezRoot", "Effect": "Deny", "Action": "*", "Resource": "*",
                                     "Condition": {"StringLike": {"aws:PrincipalArn": "arn:aws:iam::*:root"}}}),
                                  "Konto root w kontach członkowskich nie jest potrzebne do codziennej pracy; jego klucz lub hasło nie dają nic."),
    "SCP-05-BezUzytkownikowIAMIKluczy": (P({"Sid": "TylkoSSOiRole", "Effect": "Deny", "Action": ["iam:CreateUser", "iam:CreateAccessKey", "iam:CreateLoginProfile"],
                                            "Resource": "*", "Condition": {"ArnNotLike": {"aws:PrincipalArn": ROLA_BEZP}}}),
                                         "Ludzie przez IAM Identity Center, automaty przez role i OIDC — brak długowiecznych kluczy do wycieku (25/08)."),
    "SCP-06-TylkoIMDSv2": (P({"Sid": "IMDSv2PrzyStarcie", "Effect": "Deny", "Action": "ec2:RunInstances", "Resource": "arn:aws:ec2:*:*:instance/*",
                              "Condition": {"StringNotEquals": {"ec2:MetadataHttpTokens": "required"}}},
                             {"Sid": "PoswiadczeniaTylkoV2", "Effect": "Deny", "Action": "*", "Resource": "*",
                              "Condition": {"NumericLessThan": {"ec2:RoleDelivery": "2.0"}}}),
                           "Kradzież poświadczeń roli przez SSRF i IMDSv1 (Capital One, 25/01) niemożliwa w całej organizacji."),
    "SCP-07-ChronBlockPublicAccess": (P({"Sid": "BezZmianBPA", "Effect": "Deny", "Action": ["s3:PutAccountPublicAccessBlock", "s3:DeleteAccountPublicAccessBlock"],
                                         "Resource": "*", "Condition": {"ArnNotLike": {"aws:PrincipalArn": ROLA_BEZP}}}),
                                      "Block Public Access na poziomie konta zostaje włączone (25/05); wyjątki tylko przez zespół bezpieczeństwa."),
    "SCP-08-ChronRoleOrganizacji": (P({"Sid": "NieRuszajRolPlatformy", "Effect": "Deny", "Action": ["iam:AttachRolePolicy", "iam:DeleteRole", "iam:DeleteRolePolicy",
                                       "iam:DetachRolePolicy", "iam:PutRolePolicy", "iam:UpdateAssumeRolePolicy", "iam:PutRolePermissionsBoundary"],
                                       "Resource": ["arn:aws:iam::*:role/OrgSecurityAdmin", "arn:aws:iam::*:role/OrgIaCPipeline", "arn:aws:iam::*:role/AWSControlTower*"],
                                       "Condition": {"ArnNotLike": {"aws:PrincipalArn": ROLA_BEZP}}}),
                                    "Role, przez które działa zespół bezpieczeństwa i pipeline IaC, nie mogą być zmienione ani przejęte w kontach zespołów."),
    "SCP-09-SandboxBezDrogichZasobow": (P({"Sid": "TylkoMaleInstancje", "Effect": "Deny", "Action": "ec2:RunInstances", "Resource": "arn:aws:ec2:*:*:instance/*",
                                           "Condition": {"StringNotLike": {"ec2:InstanceType": ["t3.*", "t4g.*", "m7g.medium", "m7g.large"]}}},
                                          {"Sid": "BezZakupow", "Effect": "Deny", "Action": ["ec2:PurchaseReservedInstancesOffering", "savingsplans:CreateSavingsPlan",
                                           "ec2:ModifyReservedInstances"], "Resource": "*"}),
                                        "Konta eksperymentalne nie uruchomią GPU ani nie kupią rezerwacji — ograniczony koszt pomyłki i przejęcia."),
    "SCP-10-ZawieszoneBezDostepu": (P({"Sid": "WszystkoZablokowane", "Effect": "Deny", "Action": "*", "Resource": "*",
                                       "Condition": {"ArnNotLike": {"aws:PrincipalArn": ROLA_BEZP}}}),
                                    "Konto w trakcie zamykania: nikt poza zespołem bezpieczeństwa nic nie zrobi, ale zasoby i logi zostają do archiwizacji."),
}
FULL = P({"Effect": "Allow", "Action": "*", "Resource": "*"})
ATTACH = {  # gdzie dołączona (poziom ścieżki)
    "Root": ["FullAWSAccess", "SCP-01-ZostanWOrganizacji", "SCP-02-ChronUslugiBezpieczenstwa", "SCP-03-TylkoRegionyUE", "SCP-04-BezUzytkownikaRoot"],
    "Root/Security": ["FullAWSAccess"],
    "Root/Infrastructure": ["FullAWSAccess", "SCP-08-ChronRoleOrganizacji"],
    "Root/Workloads": ["FullAWSAccess", "SCP-05-BezUzytkownikowIAMIKluczy", "SCP-06-TylkoIMDSv2", "SCP-07-ChronBlockPublicAccess", "SCP-08-ChronRoleOrganizacji"],
    "Root/Workloads/Prod": ["FullAWSAccess"],
    "Root/Workloads/NonProd": ["FullAWSAccess"],
    "Root/Sandbox": ["FullAWSAccess", "SCP-05-BezUzytkownikowIAMIKluczy", "SCP-06-TylkoIMDSv2", "SCP-09-SandboxBezDrogichZasobow"],
    "Root/Suspended": ["FullAWSAccess", "SCP-10-ZawieszoneBezDostepu"],
}
RCP = P({"Sid": "TylkoNaszaOrganizacja", "Effect": "Deny", "Principal": "*", "Action": ["s3:*", "sts:AssumeRole", "kms:*", "secretsmanager:*", "sqs:*"],
         "Resource": "*", "Condition": {"StringNotEqualsIfExists": {"aws:PrincipalOrgID": ORG}, "BoolIfExists": {"aws:PrincipalIsAWSService": "false"}}},
        {"Effect": "Allow", "Principal": "*", "Action": "*", "Resource": "*"})


def konto(nazwa):
    for ou, acc in OU.items():
        if nazwa in acc:
            return ou, acc[nazwa]
    raise KeyError(nazwa)


def evaluate_scp(path, req, attach=None):
    """Dziedziczenie SCP: na każdym poziomie (Root, Root/…, konto) wymagane Allow; Deny na dowolnym poziomie wygrywa.
    AWS dołącza FullAWSAccess domyślnie do każdego roota, OU i konta — brak wpisu oznacza właśnie to."""
    attach = attach or ATTACH
    parts = path.split("/")
    levels = ["/".join(parts[:i + 1]) for i in range(len(parts))]
    for lv in levels:
        pols = [FULL if n == "FullAWSAccess" else SCP[n][0] for n in attach.get(lv, ["FullAWSAccess"])]
        e = iam.effect(pols, req)
        if e == "Deny":
            return "Deny", f"jawne Deny w SCP na poziomie {lv}"
        if e != "Allow":
            return "Deny", f"brak Allow w SCP na poziomie {lv}"
    return "Allow", "SCP zezwalają"


def req(account_id, principal, action, resource="*", **ctx):
    base = {"aws:PrincipalArn": principal, "aws:RequestedRegion": "eu-central-1", "aws:PrincipalOrgID": ORG, "aws:PrincipalAccount": account_id}
    base.update(ctx)
    return {"action": action, "resource": resource, "principal": principal, "ctx": base}


def test(nazwa_konta, kto, action, resource="*", oczekiwane="Deny", opis="", **ctx):
    if nazwa_konta == "management":
        return {"konto": "management", "akcja": action, "oczekiwane": oczekiwane, "wynik": "Allow", "powod": "konto zarządzające nie podlega SCP", "opis": opis,
                "zgodne": oczekiwane == "Allow"}
    ou, acc = konto(nazwa_konta)
    principal = {"dev": f"arn:aws:iam::{acc}:role/AWSReservedSSO_Developer_abc", "bezp": f"arn:aws:iam::{acc}:role/OrgSecurityAdmin",
                 "root": f"arn:aws:iam::{acc}:root", "app": f"arn:aws:iam::{acc}:role/sklep-app", "iac": f"arn:aws:iam::{acc}:role/OrgIaCPipeline"}[kto]
    d, why = evaluate_scp(f"{ou}/{nazwa_konta}", req(acc, principal, action, resource, **ctx))
    return {"konto": nazwa_konta, "kto": kto, "akcja": action, "oczekiwane": oczekiwane, "wynik": d, "powod": why, "opis": opis, "zgodne": d == oczekiwane}


TESTS = [
    ("sklep-prod", "dev", "organizations:LeaveOrganization", "*", "Deny", "wyjście z organizacji"),
    ("sklep-prod", "dev", "cloudtrail:StopLogging", "*", "Deny", "wyłączenie CloudTrail przez dewelopera"),
    ("sklep-prod", "bezp", "cloudtrail:StopLogging", "*", "Allow", "zespół bezpieczeństwa (np. migracja trail)"),
    ("platnosci-prod", "dev", "guardduty:DeleteDetector", "*", "Deny", "usunięcie GuardDuty"),
    ("sklep-prod", "dev", "ec2:DescribeInstances", "*", "Allow", "zwykła praca w eu-central-1"),
    ("sklep-prod", "dev", "ec2:RunInstances", "arn:aws:ec2:us-east-1:222200000001:instance/i-1", "Deny", "instancja w us-east-1", {"aws:RequestedRegion": "us-east-1", "ec2:MetadataHttpTokens": "required"}),
    ("sklep-prod", "dev", "iam:CreateRole", "*", "Allow", "IAM (usługa globalna) poza regionem UE", {"aws:RequestedRegion": "us-east-1"}),
    ("sklep-prod", "dev", "cloudfront:CreateDistribution", "*", "Allow", "CloudFront (globalny)", {"aws:RequestedRegion": "us-east-1"}),
    ("sklep-prod", "root", "s3:ListAllMyBuckets", "*", "Deny", "użycie konta root"),
    ("sklep-prod", "dev", "iam:CreateUser", "*", "Deny", "nowy użytkownik IAM"),
    ("sklep-dev", "dev", "iam:CreateAccessKey", "*", "Deny", "klucz dostępowy w koncie dev"),
    ("sklep-prod", "bezp", "iam:CreateUser", "*", "Allow", "konto awaryjne tworzone przez bezpieczeństwo"),
    ("network", "dev", "iam:CreateUser", "*", "Allow", "SCP-05 nie dotyczy OU Infrastructure (świadoma decyzja)"),
    ("sklep-prod", "app", "ec2:RunInstances", "arn:aws:ec2:eu-central-1:222200000001:instance/i-2", "Deny", "instancja z IMDSv1", {"ec2:MetadataHttpTokens": "optional"}),
    ("sklep-prod", "app", "ec2:RunInstances", "arn:aws:ec2:eu-central-1:222200000001:instance/i-3", "Allow", "instancja z IMDSv2", {"ec2:MetadataHttpTokens": "required"}),
    ("sklep-prod", "app", "s3:GetObject", "arn:aws:s3:::sklep-dane/x", "Deny", "poświadczenia roli pobrane przez IMDSv1", {"ec2:RoleDelivery": "1.0"}),
    ("sklep-prod", "app", "s3:GetObject", "arn:aws:s3:::sklep-dane/x", "Allow", "poświadczenia roli z IMDSv2", {"ec2:RoleDelivery": "2.0"}),
    ("magazyn-dev", "dev", "s3:PutAccountPublicAccessBlock", "*", "Deny", "zmiana BPA konta"),
    ("sklep-prod", "dev", "iam:UpdateAssumeRolePolicy", "arn:aws:iam::222200000001:role/OrgSecurityAdmin", "Deny", "przejęcie roli bezpieczeństwa"),
    ("sklep-prod", "dev", "iam:UpdateAssumeRolePolicy", "arn:aws:iam::222200000001:role/sklep-app", "Allow", "zmiana własnej roli aplikacji"),
    ("sandbox-anna", "dev", "ec2:RunInstances", "arn:aws:ec2:eu-central-1:444400000001:instance/i-4", "Deny", "GPU w sandboxie", {"ec2:InstanceType": "p3.16xlarge", "ec2:MetadataHttpTokens": "required"}),
    ("sandbox-anna", "dev", "ec2:RunInstances", "arn:aws:ec2:eu-central-1:444400000001:instance/i-5", "Allow", "mała instancja w sandboxie", {"ec2:InstanceType": "t3.micro", "ec2:MetadataHttpTokens": "required"}),
    ("sklep-dev", "dev", "ec2:RunInstances", "arn:aws:ec2:eu-central-1:333300000001:instance/i-6", "Allow", "duża instancja w dev (SCP-09 tylko w sandboxie)", {"ec2:InstanceType": "m7i.4xlarge", "ec2:MetadataHttpTokens": "required"}),
    ("sandbox-piotr", "dev", "ec2:PurchaseReservedInstancesOffering", "*", "Deny", "zakup rezerwacji w sandboxie"),
    ("stary-projekt", "dev", "s3:GetObject", "arn:aws:s3:::stary/x", "Deny", "jakakolwiek akcja w koncie zawieszonym"),
    ("stary-projekt", "bezp", "s3:GetObject", "arn:aws:s3:::stary/x", "Allow", "archiwizacja przez bezpieczeństwo"),
    ("log-archive", "dev", "s3:DeleteObject", "arn:aws:s3:::org-cloudtrail/x", "Allow", "SCP nie chroni obiektów — do tego Object Lock i polityka bucketu"),
    ("management", "dev", "cloudtrail:StopLogging", "*", "Allow", "konto zarządzające nie podlega SCP — dlatego bez obciążeń"),
]


def main():
    wyniki = [test(*t[:6], **(t[6] if len(t) > 6 else {})) for t in TESTS]
    rozmiary = {n: len(json.dumps(p, separators=(",", ":"))) for n, (p, _) in SCP.items()}
    per_cel = {cel: len(lista) for cel, lista in ATTACH.items()}
    # RCP: dostęp do zasobów konta sklep-prod spoza organizacji
    rcp = []
    for opis, principal, ctx, oczek in [
        ("rola z naszej organizacji czyta bucket", "arn:aws:iam::222200000002:role/platnosci-app", {"aws:PrincipalOrgID": ORG}, "Allow"),
        ("obce konto (np. z wycieku polityki bucketu) czyta bucket", "arn:aws:iam::999988887777:role/x", {"aws:PrincipalOrgID": "o-obca"}, "Deny"),
        ("usługa AWS (CloudTrail) zapisuje logi", "cloudtrail.amazonaws.com", {"aws:PrincipalIsAWSService": "true"}, "Allow"),
        ("przyjęcie roli przez obce konto (rola-tylne drzwi z 25/08)", "arn:aws:iam::999988887777:root", {"aws:PrincipalOrgID": "o-obca"}, "Deny"),
    ]:
        r = {"action": "sts:AssumeRole" if "rola" in opis and "przyjęcie" in opis else "s3:GetObject", "resource": "arn:aws:s3:::sklep-dane/x",
             "principal": principal, "ctx": {"aws:PrincipalArn": principal, **ctx}}
        d = iam.effect([RCP], r, True)
        rcp.append({"opis": opis, "oczekiwane": oczek, "wynik": "Deny" if d == "Deny" else "Allow"})
    # pułapka: odłączenie FullAWSAccess od konta (np. „zostawiamy tylko nasze SCP z Deny”)
    bez_full = dict(ATTACH, **{"Root/Workloads/Prod/magazyn-prod": ["SCP-06-TylkoIMDSv2"]})
    ou, acc = konto("magazyn-prod")
    d, why = evaluate_scp(f"{ou}/magazyn-prod", req(acc, f"arn:aws:iam::{acc}:role/magazyn-app", "dynamodb:GetItem"), bez_full)
    pulapka = {"konto": "magazyn-prod", "dolaczone_na_koncie": ["SCP-06-TylkoIMDSv2"], "akcja": "dynamodb:GetItem", "wynik": d, "powod": why}
    out = {
        "pulapka_bez_fullawsaccess": pulapka,
        "struktura": {ou: list(acc) for ou, acc in OU.items()},
        "konta": sum(len(a) for a in OU.values()) + 1,
        "dolaczenia": ATTACH,
        "scp": {n: {"uzasadnienie": u, "znaki": rozmiary[n], "polityka": p} for n, (p, u) in SCP.items()},
        "limity": {"max_znaki": max(rozmiary.values()), "limit_znakow": 10240, "max_scp_na_cel": max(per_cel.values()), "limit_scp_na_cel": 10,
                   "przekroczenia": [n for n, s in rozmiary.items() if s > 10240] + [c for c, n in per_cel.items() if n > 10]},
        "testy": wyniki,
        "testy_zgodne": sum(w["zgodne"] for w in wyniki),
        "rcp": rcp,
        "rcp_zgodne": sum(x["wynik"] == x["oczekiwane"] for x in rcp),
        "pokrycie_kont": {ou: sorted({n for lv, lst in ATTACH.items() if ou.startswith(lv) for n in lst if n != "FullAWSAccess"}) for ou in OU},
    }
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
