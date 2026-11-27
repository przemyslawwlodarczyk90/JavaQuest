"""Lab 15/07: Zero Trust w praktyce — punkt decyzyjny polityki (PDP) wg NIST SP 800-207.

1. Silnik polityki ocenia żądania na podstawie sygnałów: tożsamość (grupa, siła MFA),
   urządzenie (zarządzane, zgodne, EDR), kontekst (sieć, ryzyko logowania) i wrażliwość zasobu.
   Decyzje: allow, step-up (podnieś uwierzytelnienie), deny — z uzasadnieniem.
2. Porównanie z modelem perymetrowym (VPN/biuro = zaufane): które żądania perymetr wpuściłby,
   a Zero Trust nie, i odwrotnie.
3. Ciągła ocena: zmiana stanu urządzenia w trakcie sesji odwołuje dostęp.
4. Mikrosegmentacja: macierz dozwolonych przepływów między usługami kontra przepływy obserwowane.
Uruchom: python -I ns15_07_zero_trust_lab.py [--json]
"""
import json
import sys

RESOURCES = {
    "panel-hr": dict(sens=3, groups={"hr"}),
    "reports-api": dict(sens=2, groups={"analysts", "finance"}),
    "wiki": dict(sens=1, groups={"all"}),
    "prod-db-admin": dict(sens=4, groups={"dba"}),
}
MFA_LEVEL = {"brak": 0, "push": 1, "totp": 1, "passkey": 2}

REQUESTS = [
    dict(id=1, user="ola", groups={"analysts", "all"}, mfa="passkey", managed=True, compliant=True, edr=True, net="dom", risk="niskie", res="reports-api"),
    dict(id=2, user="jan", groups={"hr", "all"}, mfa="push", managed=True, compliant=True, edr=True, net="biuro", risk="niskie", res="panel-hr"),
    dict(id=3, user="eva", groups={"finance", "all"}, mfa="passkey", managed=False, compliant=False, edr=False, net="kawiarnia", risk="niskie", res="reports-api"),
    dict(id=4, user="piotr", groups={"analysts", "all"}, mfa="totp", managed=True, compliant=False, edr=True, net="biuro", risk="niskie", res="reports-api"),
    dict(id=5, user="kasia", groups={"dba", "all"}, mfa="passkey", managed=True, compliant=True, edr=True, net="VPN", risk="niskie", res="prod-db-admin"),
    dict(id=6, user="marek", groups={"analysts", "all"}, mfa="push", managed=True, compliant=True, edr=True, net="biuro", risk="wysokie", res="reports-api"),
    dict(id=7, user="ola", groups={"analysts", "all"}, mfa="passkey", managed=True, compliant=True, edr=True, net="dom", risk="niskie", res="panel-hr"),
    dict(id=8, user="gość", groups={"all"}, mfa="brak", managed=False, compliant=False, edr=False, net="biuro", risk="niskie", res="wiki"),
    dict(id=9, user="ewa-ext", groups={"all"}, mfa="totp", managed=False, compliant=False, edr=False, net="dom", risk="niskie", res="wiki"),
    dict(id=10, user="kasia", groups={"dba", "all"}, mfa="totp", managed=True, compliant=True, edr=True, net="biuro", risk="niskie", res="prod-db-admin"),
]


def zt_decide(r):
    res = RESOURCES[r["res"]]
    if not (res["groups"] & r["groups"]):
        return "deny", "brak uprawnienia do zasobu"
    if r["risk"] == "wysokie":
        return "deny", "wysokie ryzyko logowania"
    need_mfa = {1: 1, 2: 1, 3: 2, 4: 2}[res["sens"]]
    device_ok = r["managed"] and r["compliant"] and r["edr"]
    if res["sens"] >= 2 and not device_ok:
        if res["sens"] == 2 and MFA_LEVEL[r["mfa"]] >= 2 and not r["managed"]:
            return "allow-limited", "urządzenie niezarządzane: tylko przeglądarka, bez pobierania (sesja ograniczona)"
        return "deny", "urządzenie niezgodne z polityką"
    if MFA_LEVEL[r["mfa"]] < need_mfa:
        return "step-up", f"wymagane MFA poziomu {need_mfa} (passkey)" if need_mfa == 2 else "wymagane MFA"
    return "allow", "wszystkie sygnały spełnione"


def perimeter_decide(r):
    inside = r["net"] in ("biuro", "VPN")
    if not inside:
        return "deny", "spoza sieci firmowej"
    return "allow", "w sieci firmowej"


ALLOWED_FLOWS = {("web", "reports-api"), ("reports-api", "postgres"), ("reports-api", "queue"), ("worker", "queue"),
                 ("worker", "postgres"), ("worker", "bucket"), ("monitoring", "reports-api")}
OBSERVED = [("web", "reports-api", 18210), ("reports-api", "postgres", 9930), ("worker", "queue", 412), ("reports-api", "queue", 415),
            ("worker", "bucket", 398), ("web", "postgres", 3), ("worker", "hr-db", 51), ("monitoring", "reports-api", 1440),
            ("reports-api", "internet:paste.example", 7)]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rows = []
    for r in REQUESTS:
        zd, zw = zt_decide(r)
        pd, pw = perimeter_decide(r)
        rows.append(dict(id=r["id"], user=r["user"], res=r["res"], net=r["net"], zt=zd, zt_why=zw, per=pd, per_why=pw))
    per_only = [x["id"] for x in rows if x["per"] == "allow" and not x["zt"].startswith("allow")]
    zt_only = [x["id"] for x in rows if x["per"] == "deny" and x["zt"].startswith("allow")]
    # ciągła ocena: sesja nr 1 — po 40 min EDR zgłasza zagrożenie na urządzeniu
    session = dict(REQUESTS[0])
    t0 = zt_decide(session)[0]
    session["edr"] = False
    t40 = zt_decide(session)[0]
    violations = [(a, b, n) for a, b, n in OBSERVED if (a, b) not in ALLOWED_FLOWS]
    decisions = {x["id"]: x["zt"] for x in rows}
    assert decisions == {1: "allow", 2: "step-up", 3: "allow-limited", 4: "deny", 5: "allow", 6: "deny", 7: "deny",
                         8: "step-up", 9: "allow", 10: "step-up"}, decisions
    assert per_only == [2, 4, 6, 8, 10] and zt_only == [1, 3, 9] and t0 == "allow" and t40 == "deny"
    assert [v[:2] for v in violations] == [("web", "postgres"), ("worker", "hr-db"), ("reports-api", "internet:paste.example")]
    counts = {}
    for x in rows:
        counts[x["zt"]] = counts.get(x["zt"], 0) + 1
    out = dict(rows=rows, per_only=per_only, zt_only=zt_only, t0=t0, t40=t40, violations=[list(v) for v in violations],
               allowed=sorted(list(f) for f in ALLOWED_FLOWS), observed=[list(o) for o in OBSERVED], counts=counts,
               resources={k: dict(sens=v["sens"], groups=sorted(v["groups"])) for k, v in RESOURCES.items()},
               requests=[{**r, "groups": sorted(r["groups"])} for r in REQUESTS])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for x in rows:
        print(f"#{x['id']:<2} {x['user']:8} {x['res']:14} {x['net']:10} ZT: {x['zt']:13} {x['zt_why']:55} | perymetr: {x['per']}")
    print("\nPerymetr wpuszcza, ZT nie:", per_only, "| ZT wpuszcza, perymetr nie:", zt_only)
    print(f"Ciągła ocena sesji #1: start {t0}, po utracie zgodności EDR {t40}")
    print("Przepływy spoza macierzy:", violations)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
