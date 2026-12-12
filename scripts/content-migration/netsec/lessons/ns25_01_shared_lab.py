"""Lab 25/01: model współodpowiedzialności i typowe zagrożenia chmury — bez Dockera i bez konta w chmurze.

1) Macierz odpowiedzialności: 12 obszarów × 5 modeli usług (IaaS, zarządzany Kubernetes, PaaS, FaaS, SaaS) — kto odpowiada.
2) Osiem publicznie opisanych incydentów chmurowych: przyczyna, kategoria CSA Top Threats, strona odpowiedzialna, kontrola,
   która by zapobiegła — klasyfikacja liczona z modelu.
3) Działająca demonstracja: emulator usługi metadanych instancji (IMDSv1 i IMDSv2) i aplikacja z podatnością SSRF
   („pobierz podgląd URL”). IMDSv1 oddaje poświadczenia roli przez zwykły GET; IMDSv2 wymaga tokenu z PUT
   z nagłówkiem TTL — SSRF ograniczony do GET bez własnych nagłówków nie zdobywa poświadczeń. Nagłówek X-Forwarded-For
   blokuje żądanie tokenu (jak w AWS). Poświadczenia są fikcyjne.
Uruchom: python -I ns25_01_shared_lab.py [--json]
"""
import json
import secrets
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.stdout.reconfigure(encoding="utf-8")

MODELE = ["IaaS (EC2)", "Kubernetes zarządzany (EKS)", "PaaS (Elastic Beanstalk/App Service)", "FaaS (Lambda)", "SaaS (Microsoft 365)"]
# D = dostawca, K = klient, W = wspólna (konfiguracja po stronie klienta na platformie dostawcy)
MACIERZ = {
    "fizyczne centra danych i sprzęt":          "DDDDD",
    "hiperwizor i sieć dostawcy":               "DDDDD",
    "system operacyjny hosta/węzła i łatki":    "KWDDD",
    "środowisko uruchomieniowe (JVM, kontener)": "KKWDD",
    "kod aplikacji i zależności":               "KKKKD",
    "konfiguracja sieci (SG, NACL, publiczne IP)": "KKWWD",
    "tożsamość i uprawnienia (IAM, RBAC)":      "KKKKK",
    "dane i ich klasyfikacja":                  "KKKKK",
    "szyfrowanie danych i klucze":              "WWWWW",
    "logowanie i monitoring użycia":            "KKKKW",
    "konfiguracja usługi (publiczne zasoby, udostępnianie)": "KKKKK",
    "płaszczyzna sterowania Kubernetes (API server, etcd)": "-D---",
}

INCYDENTY = [
    {"id": "Capital One 2019", "opis": "SSRF w źle skonfigurowanym WAF na EC2 → IMDSv1 oddał poświadczenia roli → odczyt ok. 700 bucketów S3 (ponad 100 mln klientów)",
     "obszary": ["konfiguracja sieci (SG, NACL, publiczne IP)", "tożsamość i uprawnienia (IAM, RBAC)", "kod aplikacji i zależności"], "model": 0,
     "csa": "Misconfiguration and inadequate change control; IAM", "zapobieglby": "IMDSv2 wymagane, rola WAF bez s3:ListAllMyBuckets/GetObject do danych, wykrywanie użycia poświadczeń instancji spoza instancji (GuardDuty)"},
    {"id": "Uber 2016", "opis": "klucze AWS w prywatnym repozytorium GitHub (konto dewelopera bez MFA) → kopia bazy kierowców i klientów z S3",
     "obszary": ["tożsamość i uprawnienia (IAM, RBAC)", "kod aplikacji i zależności"], "model": 0,
     "csa": "Insecure secrets / IAM", "zapobieglby": "brak długowiecznych kluczy w kodzie (OIDC, role), skan sekretów, MFA na kontach SCM"},
    {"id": "Accenture 2017", "opis": "cztery publicznie dostępne buckety S3 z kluczami, hasłami i danymi klientów",
     "obszary": ["konfiguracja usługi (publiczne zasoby, udostępnianie)", "dane i ich klasyfikacja"], "model": 0,
     "csa": "Misconfiguration", "zapobieglby": "S3 Block Public Access na poziomie konta/organizacji, AWS Config, Macie"},
    {"id": "Toyota 2023", "opis": "błędna konfiguracja środowiska chmurowego udostępniała dane lokalizacji pojazdów ok. 2,15 mln klientów przez 10 lat",
     "obszary": ["konfiguracja usługi (publiczne zasoby, udostępnianie)", "logowanie i monitoring użycia"], "model": 0,
     "csa": "Misconfiguration; limited visibility", "zapobieglby": "CSPM z ciągłym skanem konfiguracji, ustawienia domyślne prywatne, przegląd ekspozycji"},
    {"id": "Snowflake (klienci) 2024", "opis": "logowanie skradzionymi hasłami (infostealery) do kont klientów bez MFA → kradzież danych m.in. Ticketmaster, AT&T",
     "obszary": ["tożsamość i uprawnienia (IAM, RBAC)"], "model": 4,
     "csa": "IAM; insecure interfaces", "zapobieglby": "MFA obowiązkowe, polityki sieciowe (allowlist IP), rotacja poświadczeń, monitorowanie logowań"},
    {"id": "Microsoft Storm-0558 2023", "opis": "skradziony klucz podpisujący konta konsumenckie MSA pozwolił fałszować tokeny do poczty Exchange Online klientów (błąd walidacji po stronie dostawcy)",
     "obszary": ["hiperwizor i sieć dostawcy"], "model": 4,
     "csa": "Cloud service provider security failure", "zapobieglby": "po stronie dostawcy: HSM dla kluczy, rotacja, walidacja wystawcy; po stronie klienta: logi (MailItemsAccessed) do wykrycia"},
    {"id": "CircleCI 2023", "opis": "malware na laptopie inżyniera → kradzież sesji SSO → dostęp do systemów i sekretów klientów przechowywanych w CI",
     "obszary": ["tożsamość i uprawnienia (IAM, RBAC)", "szyfrowanie danych i klucze"], "model": 4,
     "csa": "Supply chain / third-party", "zapobieglby": "klient: OIDC zamiast statycznych sekretów w CI, szybka rotacja; dostawca: ochrona sesji i stacji roboczych"},
    {"id": "Tesla 2018 (cryptojacking)", "opis": "konsola Kubernetes bez hasła wystawiona do internetu → pody kopiące kryptowalutę i dostęp do poświadczeń AWS w podach",
     "obszary": ["konfiguracja sieci (SG, NACL, publiczne IP)", "tożsamość i uprawnienia (IAM, RBAC)", "logowanie i monitoring użycia"], "model": 1,
     "csa": "Insecure interfaces and APIs; misconfiguration", "zapobieglby": "brak publicznego dashboardu, RBAC, sekrety poza podami (IRSA), monitoring zużycia CPU i ruchu do pul wydobywczych"},
]


def owner(obszar, model):
    c = MACIERZ[obszar][model]
    return {"D": "dostawca", "K": "klient", "W": "wspólna", "-": "nie dotyczy"}[c]


# ---------- emulator IMDS i aplikacja z SSRF ----------
CREDS = {"Code": "Success", "Type": "AWS-HMAC", "AccessKeyId": "ASIA" + secrets.token_hex(8).upper(),
         "SecretAccessKey": secrets.token_urlsafe(30), "Token": "FIKCYJNY-" + secrets.token_hex(16), "Expiration": "2026-12-12T23:59:59Z"}
ROLE = "sklep-app-ec2"


class Imds(BaseHTTPRequestHandler):
    v2_only = False
    tokens = set()
    log = []

    def log_message(self, *a):
        pass

    def _send(self, code, body, ctype="text/plain"):
        b = body.encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_PUT(self):
        Imds.log.append(("PUT", self.path, dict(self.headers)))
        if self.path != "/latest/api/token":
            return self._send(404, "")
        if "X-Forwarded-For" in self.headers:          # AWS odrzuca żądania tokenu przez proxy
            return self._send(403, "Forbidden")
        ttl = self.headers.get("X-aws-ec2-metadata-token-ttl-seconds")
        if not ttl or not ttl.isdigit() or not 1 <= int(ttl) <= 21600:
            return self._send(400, "Missing or invalid TTL")
        t = secrets.token_urlsafe(32)
        Imds.tokens.add(t)
        self._send(200, t)

    def do_GET(self):
        Imds.log.append(("GET", self.path, dict(self.headers)))
        tok = self.headers.get("X-aws-ec2-metadata-token")
        if Imds.v2_only and tok not in Imds.tokens:
            return self._send(401, "")
        base = "/latest/meta-data/iam/security-credentials/"
        if self.path == base:
            return self._send(200, ROLE)
        if self.path == base + ROLE:
            return self._send(200, json.dumps(CREDS), "application/json")
        if self.path == "/latest/meta-data/instance-id":
            return self._send(200, "i-0lab2501")
        self._send(404, "")


class App(BaseHTTPRequestHandler):
    """Aplikacja sklepu: /podglad?url=... pobiera stronę „do podglądu linku” — klasyczny SSRF (tylko GET, bez własnych nagłówków)."""
    imds_port = 0
    bezpieczna = False

    def log_message(self, *a):
        pass

    def do_GET(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        url = q.get("url", [""])[0]
        if App.bezpieczna:
            host = urllib.parse.urlparse(url).hostname or ""
            if host in ("169.254.169.254", "127.0.0.1", "localhost") or host.startswith("169.254."):
                body = b"zablokowane: adres wewnetrzny"
                self.send_response(400)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                return self.wfile.write(body)
        # emulator słucha na 127.0.0.1:port zamiast 169.254.169.254 (bez uprawnień administratora)
        url = url.replace("http://169.254.169.254", f"http://127.0.0.1:{App.imds_port}")
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"X-Forwarded-For": "203.0.113.50"}), timeout=3) as r:
                body, code = r.read(), 200
        except urllib.error.HTTPError as e:
            body, code = e.read() or str(e.code).encode(), e.code
        self.send_response(code)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def serve(handler):
    s = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def get(url, headers=None, method="GET"):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers or {}, method=method), timeout=5) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def demo():
    imds, app = serve(Imds), serve(App)
    App.imds_port = imds.server_address[1]
    a = f"http://127.0.0.1:{app.server_address[1]}/podglad?url="
    meta = "http://169.254.169.254/latest/meta-data/iam/security-credentials/"
    out = {}
    try:
        for tryb in ["IMDSv1 (optional)", "IMDSv2 (required)"]:
            Imds.v2_only = tryb.startswith("IMDSv2")
            Imds.log.clear()
            c1, rola = get(a + urllib.parse.quote(meta))
            c2, cred = get(a + urllib.parse.quote(meta + ROLE))
            ukradzione = c2 == 200 and CREDS["AccessKeyId"] in cred
            out[tryb] = {"ssrf_lista_rol": [c1, rola[:40]], "ssrf_poswiadczenia_kod": c2, "poswiadczenia_wykradzione": ukradzione,
                         "zadania_do_imds": [f"{m} {p}" for m, p, _ in Imds.log]}
        # legalny klient SDK na instancji (bez proxy): PUT po token, potem GET z tokenem
        Imds.v2_only = True
        base = f"http://127.0.0.1:{imds.server_address[1]}"
        c, tok = get(base + "/latest/api/token", {"X-aws-ec2-metadata-token-ttl-seconds": "21600"}, "PUT")
        c2, cred = get(base + "/latest/meta-data/iam/security-credentials/" + ROLE, {"X-aws-ec2-metadata-token": tok})
        c3, _ = get(base + "/latest/api/token", {"X-aws-ec2-metadata-token-ttl-seconds": "21600", "X-Forwarded-For": "203.0.113.50"}, "PUT")
        c4, _ = get(base + "/latest/api/token", {}, "PUT")
        out["sdk_na_instancji"] = {"token_kod": c, "poswiadczenia_kod": c2, "dziala": CREDS["AccessKeyId"] in cred,
                                   "token_przez_proxy_kod": c3, "token_bez_ttl_kod": c4}
        # obrona w aplikacji: blokada adresów wewnętrznych
        App.bezpieczna, Imds.v2_only = True, False
        c5, body = get(a + urllib.parse.quote(meta + ROLE))
        out["aplikacja_z_blokada"] = {"kod": c5, "odpowiedz": body[:40], "nawet_przy_IMDSv1": True}
        App.bezpieczna = False
    finally:
        imds.shutdown()
        app.shutdown()
    return out


def main():
    macierz = {o: {MODELE[i]: owner(o, i) for i in range(len(MODELE))} for o in MACIERZ}
    klient = {MODELE[i]: sum(owner(o, i) in ("klient", "wspólna") for o in MACIERZ) for i in range(len(MODELE))}
    inc = []
    for x in INCYDENTY:
        strony = sorted({owner(o, x["model"]) for o in x["obszary"]})
        inc.append({**x, "model_uslugi": MODELE[x["model"]], "odpowiedzialni": strony,
                    "glownie": "dostawca" if strony == ["dostawca"] else ("klient" if "dostawca" not in strony else "obie strony")})
    out = {"modele": MODELE, "macierz": macierz, "obszary_klienta_lub_wspolne": klient, "incydenty": inc,
           "podsumowanie": {"klient": sum(i["glownie"] == "klient" for i in inc), "dostawca": sum(i["glownie"] == "dostawca" for i in inc),
                            "obie": sum(i["glownie"] == "obie strony" for i in inc)},
           "imds": demo()}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
