"""Lab 25/02: AWS IAM od środka — ewaluacja polityk, najmniejsze uprawnienia i ścieżki eskalacji. Bez konta AWS i bez Dockera.

1) Ewaluator autoryzacji IAM według udokumentowanej logiki AWS (pojedyncze konto + Organizations): jawne Deny wygrywa,
   SCP i RCP muszą zezwalać, polityka zasobowa lub tożsamościowa musi zezwalać, granica uprawnień (permission boundary)
   i polityka sesji ograniczają. Obsługa Action/NotAction, Resource/NotResource z wieloznacznikami, Principal, warunków
   (String*, Arn*, Bool, Numeric*, IpAddress, Null, ForAnyValue/ForAllValues), zmiennych ${aws:PrincipalTag/…}.
   Ewaluator ma zestaw przypadków referencyjnych z dokumentacji (asercje) — upraszcza: brak dostępu między kontami.
2) Rola aplikacji Spring Boot „sklep-app” z polityką „na szybko” (s3:*, dynamodb:*, sqs:*, iam:PassRole na *) i 90 dni
   syntetycznego CloudTrail z jej faktycznych wywołań → wygenerowana polityka minimalna (jak IAM Access Analyzer policy
   generation) → 16 testów autoryzacji (to, co aplikacja robi: Allow; reszta: Deny) dla obu polityk.
3) SCP (regiony UE, zakaz wyłączania CloudTrail), granica uprawnień dla ról tworzonych przez zespół, ABAC z tagami.
4) Ścieżki eskalacji uprawnień: własny detektor + cloudsplaining 0.9.1 i linter parliament 1.6.4 (pip do katalogu roboczego).
Uruchom (po source env.sh): python -I ns25_02_iam_lab.py [--json]
"""
import fnmatch
import ipaddress
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
from collections import defaultdict

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ACC = "111122223333"
ROLE_ARN = f"arn:aws:iam::{ACC}:role/sklep-app"
BUCKET, TABLE, QUEUE = "sklep-zalaczniki", "zamowienia", "powiadomienia"


# ---------------- ewaluator ----------------
def as_list(x):
    return x if isinstance(x, list) else [x]


def wild(pattern, value, case=False):
    if not case:
        pattern, value = pattern.lower(), value.lower()
    rx = "^" + re.escape(pattern).replace(r"\*", ".*").replace(r"\?", ".") + "$"
    return re.match(rx, value) is not None


def subst(v, ctx):
    return re.sub(r"\$\{([^}]+)\}", lambda m: str(ctx.get(m.group(1), "\x00brak\x00")), v)


def cond_ok(conds, ctx):
    for op, kv in (conds or {}).items():
        quant = None
        if op.startswith("ForAnyValue:") or op.startswith("ForAllValues:"):
            quant, op = op.split(":", 1)
        if_exists = op.endswith("IfExists")
        op = op[:-8] if if_exists else op
        for key, vals in kv.items():
            vals = [subst(str(v), ctx) for v in as_list(vals)]
            if op == "Null":
                present = key in ctx
                if (vals[0].lower() == "true") == present:
                    return False
                continue
            if key not in ctx:
                # brak klucza w kontekście: operatory zanegowane (…Not…) są wtedy spełnione (dokumentacja AWS),
                # pozostałe — nie, chyba że …IfExists lub ForAllValues
                if if_exists or quant == "ForAllValues" or "Not" in op:
                    continue
                return False
            actual = [str(a) for a in as_list(ctx[key])]

            def one(a):
                if op in ("StringEquals", "ArnEquals"):
                    return a in vals
                if op == "StringEqualsIgnoreCase":
                    return a.lower() in [v.lower() for v in vals]
                if op in ("StringLike", "ArnLike"):
                    return any(wild(v, a, case=True) for v in vals)
                if op in ("StringNotEquals", "ArnNotEquals"):
                    return a not in vals
                if op in ("StringNotLike", "ArnNotLike"):
                    return not any(wild(v, a, case=True) for v in vals)
                if op == "Bool":
                    return a.lower() == vals[0].lower()
                if op.startswith("Numeric"):
                    x, ys = float(a), [float(v) for v in vals]
                    return {"NumericEquals": any(x == y for y in ys), "NumericNotEquals": all(x != y for y in ys),
                            "NumericLessThan": any(x < y for y in ys), "NumericLessThanEquals": any(x <= y for y in ys),
                            "NumericGreaterThan": any(x > y for y in ys), "NumericGreaterThanEquals": any(x >= y for y in ys)}[op]
                if op == "IpAddress":
                    return any(ipaddress.ip_address(a) in ipaddress.ip_network(v, strict=False) for v in vals)
                if op == "NotIpAddress":
                    return not any(ipaddress.ip_address(a) in ipaddress.ip_network(v, strict=False) for v in vals)
                raise ValueError("nieobsługiwany operator " + op)

            if quant == "ForAllValues":
                ok = all(one(a) for a in actual)
            else:
                ok = any(one(a) for a in actual)
            if not ok:
                return False
    return True


def stmt_matches(st, req, check_principal=False):
    a, r = req["action"], req["resource"]
    if "Action" in st and not any(wild(p, a) for p in as_list(st["Action"])):
        return False
    if "NotAction" in st and any(wild(p, a) for p in as_list(st["NotAction"])):
        return False
    if "Resource" in st and not any(wild(subst(p, req["ctx"]), r, case=True) for p in as_list(st["Resource"])):
        return False
    if "NotResource" in st and any(wild(subst(p, req["ctx"]), r, case=True) for p in as_list(st["NotResource"])):
        return False
    if check_principal:
        pr = st.get("Principal", {})
        if pr != "*" and not any(p == "*" or p == req["principal"] or p == f"arn:aws:iam::{ACC}:root" for p in as_list(pr.get("AWS", []))):
            return False
    return cond_ok(st.get("Condition"), req["ctx"])


def effect(policies, req, principal=False):
    """Zwraca 'Deny' (jawne), 'Allow' albo None (domyślna odmowa) dla zbioru polityk."""
    res = None
    for pol in policies:
        for st in as_list(pol["Statement"]):
            if stmt_matches(st, req, principal):
                if st["Effect"] == "Deny":
                    return "Deny"
                res = "Allow"
    return res


def authorize(req, identity=(), resource_pol=(), scp=None, rcp=None, boundary=None, session=None):
    """Logika ewaluacji AWS (pojedyncze konto). Zwraca (decyzja, powód)."""
    layers = [("tożsamościowa", list(identity), False), ("zasobowa", list(resource_pol), True)]
    for extra, name in [(scp, "SCP"), (rcp, "RCP"), (boundary, "granica uprawnień"), (session, "polityka sesji")]:
        if extra is not None:
            layers.append((name, [extra] if isinstance(extra, dict) else list(extra), name == "RCP"))
    for name, pols, pr in layers:
        if effect(pols, req, pr) == "Deny":
            return "Deny", f"jawne Deny ({name})"
    if scp is not None and effect([scp] if isinstance(scp, dict) else scp, req) != "Allow":
        return "Deny", "SCP nie zezwala"
    if rcp is not None and effect([rcp] if isinstance(rcp, dict) else rcp, req, True) != "Allow":
        return "Deny", "RCP nie zezwala"
    res_allow = effect(resource_pol, req, True) == "Allow"
    id_allow = effect(identity, req) == "Allow"
    if not (res_allow or id_allow):
        return "Deny", "brak Allow (domyślna odmowa)"
    # zezwolenie w polityce zasobowej dla ARN roli nadal podlega granicy i polityce sesji
    if boundary is not None and effect([boundary], req) != "Allow":
        return "Deny", "granica uprawnień nie zezwala"
    if session is not None and effect([session], req) != "Allow":
        return "Deny", "polityka sesji nie zezwala"
    return "Allow", "Allow w polityce " + ("zasobowej" if res_allow and not id_allow else "tożsamościowej")


def R(action, resource, **ctx):
    base = {"aws:PrincipalArn": ROLE_ARN, "aws:RequestedRegion": "eu-central-1", "aws:SecureTransport": "true", "aws:SourceIp": "10.24.1.15"}
    return {"action": action, "resource": resource, "principal": ROLE_ARN, "ctx": {**base, **ctx}}


def P(*stmts):
    return {"Version": "2012-10-17", "Statement": list(stmts)}


def S(effect_, action, resource="*", **kw):
    st = {"Effect": effect_, "Action": action, "Resource": resource}
    st.update(kw)
    return st


def self_test():
    """Przypadki referencyjne zgodne z dokumentacją AWS (Policy evaluation logic)."""
    allow_s3 = P(S("Allow", "s3:GetObject", f"arn:aws:s3:::{BUCKET}/*"))
    req = R("s3:GetObject", f"arn:aws:s3:::{BUCKET}/a.pdf")
    cases = [
        ("domyślna odmowa bez polityk", authorize(req)[0], "Deny"),
        ("Allow w polityce tożsamościowej", authorize(req, [allow_s3])[0], "Allow"),
        ("jawne Deny wygrywa z Allow", authorize(req, [allow_s3, P(S("Deny", "s3:*"))])[0], "Deny"),
        ("SCP bez Allow blokuje mimo Allow w IAM", authorize(req, [allow_s3], scp=P(S("Allow", "ec2:*")))[0], "Deny"),
        ("SCP nie nadaje uprawnień", authorize(req, [], scp=P(S("Allow", "*")))[0], "Deny"),
        ("granica bez akcji blokuje", authorize(req, [allow_s3], boundary=P(S("Allow", "dynamodb:*")))[0], "Deny"),
        ("granica sama nie nadaje", authorize(req, [], boundary=P(S("Allow", "s3:*")))[0], "Deny"),
        ("polityka zasobowa dla ARN roli wystarcza w tym samym koncie",
         authorize(req, [], [P(S("Allow", "s3:GetObject", f"arn:aws:s3:::{BUCKET}/*", Principal={"AWS": ROLE_ARN}))])[0], "Allow"),
        ("…ale nadal ogranicza ją granica uprawnień",
         authorize(req, [], [P(S("Allow", "s3:GetObject", f"arn:aws:s3:::{BUCKET}/*", Principal={"AWS": ROLE_ARN}))], boundary=P(S("Allow", "sqs:*")))[0], "Deny"),
        ("NotAction w polityce sesji: wszystko poza iam:*", authorize(R("ec2:RunInstances", "*"), [P(S("Allow", "*"))],
                                                                     session=P({"Effect": "Allow", "NotAction": "iam:*", "Resource": "*"}))[0], "Allow"),
        ("warunek aws:SecureTransport=false → Deny", authorize(R("s3:GetObject", f"arn:aws:s3:::{BUCKET}/a", **{"aws:SecureTransport": "false"}),
                                                                [allow_s3, P(S("Deny", "s3:*", Condition={"Bool": {"aws:SecureTransport": "false"}}))])[0], "Deny"),
        ("zmienna ${aws:PrincipalTag/zespol} w Resource", authorize(R("s3:GetObject", "arn:aws:s3:::dane/platnosci/x", **{"aws:PrincipalTag/zespol": "platnosci"}),
                                                                    [P(S("Allow", "s3:GetObject", "arn:aws:s3:::dane/${aws:PrincipalTag/zespol}/*"))])[0], "Allow"),
        ("StringNotEquals przy braku klucza w kontekście → spełniony (Deny działa)",
         authorize(R("s3:GetObject", f"arn:aws:s3:::{BUCKET}/a"), [allow_s3, P(S("Deny", "s3:GetObject", f"arn:aws:s3:::{BUCKET}/*",
                   Condition={"StringNotEquals": {"aws:SourceVpce": "vpce-1"}}))])[0], "Deny"),
        ("brak tagu → zmienna nie pasuje", authorize(R("s3:GetObject", "arn:aws:s3:::dane/platnosci/x"),
                                                    [P(S("Allow", "s3:GetObject", "arn:aws:s3:::dane/${aws:PrincipalTag/zespol}/*"))])[0], "Deny"),
    ]
    bad = [c for c in cases if c[1] != c[2]]
    assert not bad, bad
    return [{"przypadek": c[0], "wynik": c[1]} for c in cases]


# ---------------- scenariusz roli aplikacji ----------------
BROAD = P(S("Allow", ["s3:*", "dynamodb:*", "sqs:*", "kms:*"], "*"), S("Allow", "iam:PassRole", "*"), S("Allow", ["ec2:RunInstances", "lambda:CreateFunction"], "*"))


# typowe błędy pisane ręcznie: ARN bucketu zamiast obiektów, literówka w kluczu warunku
BLEDNA = P(S("Allow", ["s3:GetObject", "s3:PutObject"], f"arn:aws:s3:::{BUCKET}"),
           S("Allow", "sqs:SendMessage", f"arn:aws:sqs:eu-central-1:{ACC}:{QUEUE}",
             Condition={"StringEquals": {"aws:RequestedRegon": "eu-central-1"}}))


def cloudtrail(seed=2502):
    """90 dni zdarzeń roli sklep-app (syntetyczne, w formacie zbliżonym do CloudTrail)."""
    rnd = random.Random(seed)
    used = [("s3.amazonaws.com", "GetObject", f"arn:aws:s3:::{BUCKET}/faktury/{{}}.pdf"),
            ("s3.amazonaws.com", "PutObject", f"arn:aws:s3:::{BUCKET}/faktury/{{}}.pdf"),
            ("dynamodb.amazonaws.com", "GetItem", f"arn:aws:dynamodb:eu-central-1:{ACC}:table/{TABLE}"),
            ("dynamodb.amazonaws.com", "PutItem", f"arn:aws:dynamodb:eu-central-1:{ACC}:table/{TABLE}"),
            ("dynamodb.amazonaws.com", "Query", f"arn:aws:dynamodb:eu-central-1:{ACC}:table/{TABLE}/index/po-kliencie"),
            ("sqs.amazonaws.com", "SendMessage", f"arn:aws:sqs:eu-central-1:{ACC}:{QUEUE}"),
            ("kms.amazonaws.com", "GenerateDataKey", f"arn:aws:kms:eu-central-1:{ACC}:key/7d1c0e3a-0000-4000-8000-25025b02a001"),
            ("kms.amazonaws.com", "Decrypt", f"arn:aws:kms:eu-central-1:{ACC}:key/7d1c0e3a-0000-4000-8000-25025b02a001")]
    ev = []
    for day in range(90):
        for src, name, res in used:
            for _ in range(rnd.randint(20, 200) if src != "kms.amazonaws.com" else rnd.randint(5, 40)):
                ev.append({"eventSource": src, "eventName": name, "resource": res.format(rnd.randint(1000, 9999)), "day": day})
    return ev


def generate_policy(events):
    by = defaultdict(set)
    for e in events:
        svc = e["eventSource"].split(".")[0]
        r = e["resource"]
        if svc == "s3":
            r = re.sub(r"/faktury/.*", "/faktury/*", r)
        by[(svc + ":" + e["eventName"])].add(r)
    groups = defaultdict(list)
    for act, res in sorted(by.items()):
        groups[tuple(sorted(res))].append(act)
    stmts = [S("Allow", sorted(acts), list(res) if len(res) > 1 else res[0]) for res, acts in groups.items()]
    for i, st in enumerate(stmts):
        st["Sid"] = "Uzywane" + str(i + 1)
    return P(*stmts), len(by)


def tests():
    k = f"arn:aws:kms:eu-central-1:{ACC}:key/7d1c0e3a-0000-4000-8000-25025b02a001"
    t = f"arn:aws:dynamodb:eu-central-1:{ACC}:table/{TABLE}"
    return [
        ("s3:GetObject", f"arn:aws:s3:::{BUCKET}/faktury/2026-1.pdf", "Allow"),
        ("s3:PutObject", f"arn:aws:s3:::{BUCKET}/faktury/2026-2.pdf", "Allow"),
        ("dynamodb:GetItem", t, "Allow"), ("dynamodb:PutItem", t, "Allow"), ("dynamodb:Query", t + "/index/po-kliencie", "Allow"),
        ("sqs:SendMessage", f"arn:aws:sqs:eu-central-1:{ACC}:{QUEUE}", "Allow"),
        ("kms:Decrypt", k, "Allow"),
        ("s3:GetObject", f"arn:aws:s3:::{BUCKET}/eksport/klienci.csv", "Deny"),
        ("s3:GetObject", "arn:aws:s3:::inny-bucket-z-danymi/backup.sql", "Deny"),
        ("s3:DeleteBucket", f"arn:aws:s3:::{BUCKET}", "Deny"),
        ("s3:PutBucketPolicy", f"arn:aws:s3:::{BUCKET}", "Deny"),
        ("dynamodb:Scan", t, "Deny"), ("dynamodb:DeleteTable", t, "Deny"),
        ("kms:ScheduleKeyDeletion", k, "Deny"),
        ("iam:PassRole", f"arn:aws:iam::{ACC}:role/admin", "Deny"),
        ("lambda:CreateFunction", f"arn:aws:lambda:eu-central-1:{ACC}:function:x", "Deny"),
    ]


ESCALATION = {
    "iam:CreatePolicyVersion": "nowa domyślna wersja polityki z Allow *",
    "iam:SetDefaultPolicyVersion": "przełączenie na starszą, szerszą wersję polityki",
    "iam:AttachRolePolicy": "dołączenie AdministratorAccess do własnej roli",
    "iam:PutRolePolicy": "wpisanie polityki inline do własnej roli",
    "iam:UpdateAssumeRolePolicy": "dopisanie siebie do zaufania roli administratora",
    "iam:CreateAccessKey": "klucze dla innego użytkownika",
    "iam:PassRole+ec2:RunInstances": "instancja z rolą administratora, poświadczenia z IMDS",
    "iam:PassRole+lambda:CreateFunction": "funkcja z rolą administratora",
}


def escalation(policy):
    allowed = lambda a: authorize(R(a, "*"), [policy])[0] == "Allow"
    out = []
    for k, why in ESCALATION.items():
        if all(allowed(a) for a in k.split("+")):
            out.append({"sciezka": k, "opis": why})
    return out


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2502_", dir=base)
    out = {}
    try:
        out["ewaluator"] = self_test()
        ev = cloudtrail()
        minimal, n_actions = generate_policy(ev)
        out["cloudtrail"] = {"zdarzen": len(ev), "dni": 90, "uzyte_akcje": n_actions,
                             "akcje_w_polityce_szerokiej": "s3:*, dynamodb:*, sqs:*, kms:*, iam:PassRole, ec2:RunInstances, lambda:CreateFunction"}
        out["polityka_minimalna"] = minimal
        res = []
        for a, r, exp in tests():
            rb, rm = authorize(R(a, r), [BROAD]), authorize(R(a, r), [minimal])
            res.append({"akcja": a, "zasob": r.split(":")[-1][:60], "oczekiwane": exp, "szeroka": rb[0], "minimalna": rm[0], "powod_min": rm[1]})
        out["testy"] = res
        out["testy_podsumowanie"] = {"szeroka_zgodne": sum(x["szeroka"] == x["oczekiwane"] for x in res),
                                     "minimalna_zgodne": sum(x["minimalna"] == x["oczekiwane"] for x in res), "wszystkie": len(res)}
        out["bledna"] = {"s3_get_faktura": authorize(R("s3:GetObject", f"arn:aws:s3:::{BUCKET}/faktury/1.pdf"), [BLEDNA])[0],
                         "sqs_send": authorize(R("sqs:SendMessage", f"arn:aws:sqs:eu-central-1:{ACC}:{QUEUE}"), [BLEDNA])[0]}
        # SCP i granica uprawnień
        scp = P(S("Allow", "*"),
                {"Sid": "TylkoUE", "Effect": "Deny", "NotAction": ["iam:*", "sts:*", "organizations:*", "support:*", "cloudfront:*", "route53:*"], "Resource": "*",
                 "Condition": {"StringNotEquals": {"aws:RequestedRegion": ["eu-central-1", "eu-west-1"]}}},
                {"Sid": "ChronCloudTrail", "Effect": "Deny", "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail"], "Resource": "*",
                 "Condition": {"StringNotLike": {"aws:PrincipalArn": f"arn:aws:iam::{ACC}:role/BezpieczenstwoAdmin"}}})
        admin = P(S("Allow", "*"))
        bnd = P(S("Allow", ["s3:*", "dynamodb:*", "sqs:*", "logs:*", "kms:Decrypt", "kms:GenerateDataKey"]),
                S("Deny", ["iam:*", "organizations:*", "cloudtrail:*"]))
        scen = [
            ("admin uruchamia EC2 w us-east-1", R("ec2:RunInstances", "*", **{"aws:RequestedRegion": "us-east-1"}), dict(identity=[admin], scp=scp)),
            ("admin uruchamia EC2 w eu-central-1", R("ec2:RunInstances", "*"), dict(identity=[admin], scp=scp)),
            ("admin wyłącza CloudTrail", R("cloudtrail:StopLogging", f"arn:aws:cloudtrail:eu-central-1:{ACC}:trail/org"), dict(identity=[admin], scp=scp)),
            ("zespół bezpieczeństwa wyłącza CloudTrail", R("cloudtrail:StopLogging", f"arn:aws:cloudtrail:eu-central-1:{ACC}:trail/org",
                                                          **{"aws:PrincipalArn": f"arn:aws:iam::{ACC}:role/BezpieczenstwoAdmin"}), dict(identity=[admin], scp=scp)),
            ("rola zespołu z Allow * i granicą: s3", R("s3:GetObject", f"arn:aws:s3:::{BUCKET}/x"), dict(identity=[admin], boundary=bnd)),
            ("rola zespołu z Allow * i granicą: iam:CreateUser", R("iam:CreateUser", "*"), dict(identity=[admin], boundary=bnd)),
            ("rola zespołu z Allow * i granicą: ec2", R("ec2:RunInstances", "*"), dict(identity=[admin], boundary=bnd)),
            ("polityka sesji zawęża admina do odczytu S3", R("s3:PutObject", f"arn:aws:s3:::{BUCKET}/x"),
             dict(identity=[admin], session=P(S("Allow", ["s3:GetObject", "s3:ListBucket"])))),
        ]
        out["scp_granice"] = [{"scenariusz": n, "decyzja": authorize(r, **kw)[0], "powod": authorize(r, **kw)[1]} for n, r, kw in scen]
        # ABAC
        abac = P(S("Allow", ["dynamodb:GetItem", "dynamodb:PutItem"], f"arn:aws:dynamodb:eu-central-1:{ACC}:table/*",
                   Condition={"StringEquals": {"aws:ResourceTag/zespol": "${aws:PrincipalTag/zespol}"}}))
        tb = f"arn:aws:dynamodb:eu-central-1:{ACC}:table/platnosci-transakcje"
        out["abac"] = [
            {"kto": "zespol=platnosci", "tabela": "zespol=platnosci", "decyzja": authorize(R("dynamodb:GetItem", tb, **{"aws:PrincipalTag/zespol": "platnosci", "aws:ResourceTag/zespol": "platnosci"}), [abac])[0]},
            {"kto": "zespol=sklep", "tabela": "zespol=platnosci", "decyzja": authorize(R("dynamodb:GetItem", tb, **{"aws:PrincipalTag/zespol": "sklep", "aws:ResourceTag/zespol": "platnosci"}), [abac])[0]},
            {"kto": "bez tagu", "tabela": "zespol=platnosci", "decyzja": authorize(R("dynamodb:GetItem", tb, **{"aws:ResourceTag/zespol": "platnosci"}), [abac])[0]},
        ]
        # eskalacja: własny detektor + cloudsplaining + parliament
        out["eskalacja"] = {"szeroka": escalation(BROAD), "minimalna": escalation(minimal)}
        py = os.path.join(work, "py")
        code = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", py,
                               "cloudsplaining==0.9.1", "parliament==1.6.4", "setuptools<81"], capture_output=True, timeout=900)
        if code.returncode:
            raise RuntimeError("pip: " + code.stderr.decode()[-1500:])
        env = {**os.environ, "PYTHONPATH": py, "PYTHONIOENCODING": "utf-8"}
        tools = {}
        for name, pol in [("szeroka", BROAD), ("minimalna", minimal), ("z_bledami", BLEDNA)]:
            f = os.path.join(work, name + ".json")
            json.dump(pol, open(f, "w"))
            r = subprocess.run([sys.executable, "-c", "from cloudsplaining.bin.cli import main; main()", "scan-policy-file", "--input-file", f],
                               capture_output=True, timeout=300, env=env, cwd=work)
            txt = re.sub(r"\x1b\[[0-9;]*m", "", r.stdout.decode("utf-8", "replace"))
            issues = []
            for blk in txt.split("Potential Issue found: ")[1:]:
                title = blk.splitlines()[0].strip()
                acts = re.search(r"Actions:\s*(.+)", blk)
                meth = re.findall(r"- Method:\s*(\S+)", blk)
                n = len([x for x in acts.group(1).split(",") if x.strip()]) if acts else 0
                issues.append({"problem": title, "akcji": n, "metody": meth,
                               "przyklad": ", ".join(x.strip() for x in acts.group(1).split(",")[:4]) if acts else ""})
            # CLI parliament 1.6.4 pisze log do /tmp (nie działa na Windows) — używamy API biblioteki
            p = subprocess.run([sys.executable, "-W", "ignore", "-c",
                                "import parliament,json,sys; p=parliament.analyze_policy_string(open(sys.argv[1]).read());"
                                "print(json.dumps([{'issue':f.issue,'detail':str(f.detail)[:160]} for f in p.findings]))", f],
                               capture_output=True, timeout=300, env=env, cwd=work)
            lint = json.loads(p.stdout.decode("utf-8", "replace").strip() or "[]")
            tools[name] = {"cloudsplaining": issues, "cloudsplaining_kod": r.returncode,
                           "cloudsplaining_stderr": r.stderr.decode("utf-8", "replace")[-300:] if not txt.strip() else "",
                           "parliament": [{"problem": x["issue"], "szczegoly": x["detail"]} for x in lint]}
        out["narzedzia"] = tools
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
