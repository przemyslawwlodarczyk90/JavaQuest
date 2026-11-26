"""Laboratorium 16/10: dzierżawy sekretów, rotacja i dostęp just-in-time (model dydaktyczny).

1. Dzierżawy jak w HashiCorp Vault: lease z TTL, odnowienie o increment, nie dłużej niż max_ttl od utworzenia.
2. Rotacja jak w AWS Secrets Manager: createSecret → setSecret → testSecret → finishSecret
   (etykiety AWSPENDING / AWSCURRENT / AWSPREVIOUS), strategia jednego użytkownika i naprzemiennych użytkowników,
   aplikacja z hasłem zapamiętanym na zawsze kontra aplikacja odświeżająca sekret po błędzie logowania.
3. Just-in-time: aktywacja roli na czas, wygaśnięcie i alert przy użyciu konta break-glass.
Czasy w minutach od startu. Wszystko syntetyczne, bez połączeń sieciowych.
Uruchom: python -I scripts/content-migration/netsec/lessons/ns16_10_secrets_pam_lab.py [--json]
"""
import json
import sys


# ---------- 1. Dzierżawy ----------
def lease_expiry(created, ttl, max_ttl, renewals):
    """Zwraca czas wygaśnięcia po serii odnowień (t, increment). Odnowienie po wygaśnięciu się nie udaje."""
    expiry = min(created + ttl, created + max_ttl)
    for t, inc in renewals:
        if t >= expiry:
            break                                   # dzierżawa już wygasła — odnowienie odrzucone
        expiry = min(t + inc, created + max_ttl)
    return expiry


SCENARIOS = [
    ("Bez odnowień", 0, 60, 480, [], 45),
    ("Bez odnowień, sprawdzenie po TTL", 0, 60, 480, [], 75),
    ("Jedno odnowienie przed wygaśnięciem", 0, 60, 480, [(50, 60)], 75),
    ("Odnowienie za późno", 0, 60, 480, [(65, 60)], 70),
    ("Regularne odnowienia co 45 min", 0, 60, 240, [(45, 60), (90, 60), (135, 60), (180, 60)], 230),
    ("Odnowienia ograniczone przez max_ttl", 0, 60, 240, [(45, 60), (90, 60), (135, 60), (180, 60), (225, 60)], 245),
    ("Krótki TTL dla CI", 10, 15, 30, [(20, 15)], 34),
    ("Odnowienie o mniejszy increment", 0, 120, 480, [(100, 30)], 125),
    ("Odnowienie tuż przed max_ttl", 0, 60, 90, [(55, 60)], 91),
    ("Późny start dzierżawy", 300, 30, 60, [(320, 30), (345, 30)], 359),
]


def lease_rows():
    rows = []
    for name, created, ttl, max_ttl, renewals, check in SCENARIOS:
        exp = lease_expiry(created, ttl, max_ttl, renewals)
        rows.append({"name": name, "created": created, "ttl": ttl, "max_ttl": max_ttl, "renewals": renewals,
                     "check": check, "expiry": exp, "valid": check < exp})
    return rows


# ---------- 2. Rotacja ----------
class SecretsManager:
    def __init__(self, value):
        self.versions = {"v1": value}
        self.labels = {"AWSCURRENT": "v1"}

    def get(self, label="AWSCURRENT"):
        return self.versions[self.labels[label]]

    def rotate(self, db, strategy, n):
        new_v = f"v{n}"
        new_user = db.alternate_user() if strategy == "alternating" else db.primary
        self.versions[new_v] = (new_user, f"pw-{n}")                 # 1. createSecret → AWSPENDING
        self.labels["AWSPENDING"] = new_v
        db.set_password(*self.versions[new_v], strategy)              # 2. setSecret
        assert db.login(*self.versions[new_v])                        # 3. testSecret
        self.labels["AWSPREVIOUS"] = self.labels["AWSCURRENT"]        # 4. finishSecret
        self.labels["AWSCURRENT"] = new_v
        del self.labels["AWSPENDING"]


class Database:
    def __init__(self):
        self.primary = "atlas_app"
        self.passwords = {"atlas_app": "pw-1"}

    def alternate_user(self):
        return "atlas_app_clone" if self.last_user() == "atlas_app" else "atlas_app"

    def last_user(self):
        return getattr(self, "_last", "atlas_app")

    def set_password(self, user, pw, strategy):
        self.passwords[user] = pw                                     # jeden użytkownik: stare hasło przestaje działać
        self._last = user

    def login(self, user, pw):
        return self.passwords.get(user) == pw


class CachingApp:
    """Pobiera sekret raz przy starcie i nigdy go nie odświeża."""
    def __init__(self, sm):
        self.creds = sm.get()

    def query(self, db, sm):
        return db.login(*self.creds)


class RefreshingApp:
    """Przy błędzie logowania pobiera AWSCURRENT ponownie i próbuje jeszcze raz."""
    def __init__(self, sm):
        self.creds = sm.get()

    def query(self, db, sm):
        if db.login(*self.creds):
            return True
        self.creds = sm.get()
        return db.login(*self.creds)


def rotation_rows():
    out = []
    for strategy in ("single", "alternating"):
        db = Database()
        sm = SecretsManager(("atlas_app", "pw-1"))
        apps = {"cache na zawsze": CachingApp(sm), "odświeża po błędzie": RefreshingApp(sm)}
        sm.rotate(db, strategy, 2)
        for name, app in apps.items():
            out.append({"strategy": strategy, "app": name, "after_rotation_1": app.query(db, sm)})
        sm.rotate(db, strategy, 3)
        for row, (name, app) in zip(out[-2:], apps.items()):
            row["after_rotation_2"] = app.query(db, sm)
    return out


# ---------- 3. JIT i break-glass ----------
def jit_rows():
    grants = [{"user": "adam", "role": "DBA", "start": 60, "minutes": 120, "approved": True},
              {"user": "ola", "role": "DBA", "start": 90, "minutes": 60, "approved": False}]
    uses = [("adam", 100), ("adam", 200), ("ola", 100), ("breakglass", 400)]
    rows = []
    for user, t in uses:
        if user == "breakglass":
            rows.append({"user": user, "t": t, "result": "ALLOW + ALERT krytyczny (konto awaryjne)"})
            continue
        g = next((g for g in grants if g["user"] == user), None)
        if not g or not g["approved"]:
            rows.append({"user": user, "t": t, "result": "DENY: brak zatwierdzonej aktywacji"})
        elif g["start"] <= t < g["start"] + g["minutes"]:
            rows.append({"user": user, "t": t, "result": "ALLOW (aktywacja do t=" + str(g["start"] + g["minutes"]) + ")"})
        else:
            rows.append({"user": user, "t": t, "result": "DENY: aktywacja wygasła"})
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    leases, rot, jit = lease_rows(), rotation_rows(), jit_rows()
    assert [r["expiry"] for r in leases] == [60, 60, 110, 60, 240, 240, 35, 130, 90, 360], [r["expiry"] for r in leases]
    single = {r["app"]: r for r in rot if r["strategy"] == "single"}
    alt = {r["app"]: r for r in rot if r["strategy"] == "alternating"}
    assert single["cache na zawsze"]["after_rotation_1"] is False and single["odświeża po błędzie"]["after_rotation_1"] is True
    assert alt["cache na zawsze"]["after_rotation_1"] is True and alt["cache na zawsze"]["after_rotation_2"] is False
    assert alt["odświeża po błędzie"]["after_rotation_2"] is True
    assert [j["result"].split(" ")[0] for j in jit] == ["ALLOW", "DENY:", "DENY:", "ALLOW"]
    if "--json" in sys.argv:
        print(json.dumps({"leases": leases, "rotation": rot, "jit": jit}, ensure_ascii=False))
        return
    print("== Dzierżawy (minuty) ==")
    for r in leases:
        print(f"{r['name']:40} TTL {r['ttl']:>3} max {r['max_ttl']:>3} -> wygasa t={r['expiry']:>3}; t={r['check']:>3}: {'ważna' if r['valid'] else 'nieważna'}")
    print("\n== Rotacja hasła bazy ==")
    for r in rot:
        print(f"{r['strategy']:12} {r['app']:22} po 1. rotacji: {'OK' if r['after_rotation_1'] else 'BŁĄD LOGOWANIA'}; "
              f"po 2.: {'OK' if r['after_rotation_2'] else 'BŁĄD LOGOWANIA'}")
    print("\n== Just-in-time i break-glass ==")
    for j in jit:
        print(f"{j['user']:12} t={j['t']:>3}: {j['result']}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
