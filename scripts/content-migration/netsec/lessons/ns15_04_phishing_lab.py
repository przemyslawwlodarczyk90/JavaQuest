"""Lab 15/04: wektory ataku i socjotechnika — analiza wiadomości e-mail po stronie obrony.

Pięć syntetycznych wiadomości RFC 5322 parsowanych modułem email z biblioteki standardowej.
Analizator sprawdza sygnały: wynik DMARC/SPF/DKIM z nagłówka Authentication-Results (RFC 8601),
niezgodność domeny From / Reply-To / Return-Path, domeny podobne do atlas.example (odległość
Levenshteina i „szkielet” znaków rn→m, 0→o, 1→l), domeny punycode (xn--, IDNA),
niezgodność tekstu linku i adresu w HTML, ryzykowne załączniki i słowa presji czasu.
Wynik punktowy ≥ 5 → podejrzana. Nazwy i adresy syntetyczne (RFC 2606, RFC 5737).
Uruchom: python -I ns15_04_phishing_lab.py [--json]
"""
import json
import re
import sys
from email import message_from_string
from email.utils import parseaddr
from html.parser import HTMLParser

OWN = "atlas.example"
EXEC_NAMES = {"Anna Prezes", "Marek Finanse"}
RISKY_EXT = (".iso", ".img", ".html", ".htm", ".js", ".vbs", ".lnk", ".exe", ".scr", ".one", ".xlsm", ".docm")
URGENT = ["pilne", "natychmiast", "dzisiaj", "w ciągu 24 godzin", "zablokowane", "ostatnie ostrzeżenie", "poufne"]

MSGS = {
"newsletter": """From: Atlas News <news@atlas.example>
Return-Path: <bounce@mailer.atlas.example>
To: ola@atlas.example
Subject: Listopadowe nowości w Atlas Reports
Authentication-Results: mx.atlas.example; spf=pass smtp.mailfrom=mailer.atlas.example; dkim=pass header.d=atlas.example; dmarc=pass header.from=atlas.example
Content-Type: text/html; charset=utf-8

<p>Zobacz nowe raporty: <a href="https://reports.atlas.example/nowosci">https://reports.atlas.example/nowosci</a></p>
""",
"bec": """From: Anna Prezes <anna.prezes.atlas@freemail.example>
Reply-To: anna.prezes.ceo@mailbox.example
Return-Path: <anna.prezes.atlas@freemail.example>
To: marek@atlas.example
Subject: Pilne - przelew dzisiaj
Authentication-Results: mx.atlas.example; spf=pass smtp.mailfrom=freemail.example; dkim=pass header.d=freemail.example; dmarc=pass header.from=freemail.example
Content-Type: text/plain; charset=utf-8

Marku, potrzebuję pilnie przelewu 48 500 EUR dla nowego dostawcy. Sprawa poufne, nie dzwoń, jestem na spotkaniu. Zrób to dzisiaj.
""",
"lookalike": """From: Dział IT <it@atlas-exarnple.example>
Return-Path: <it@atlas-exarnple.example>
To: ola@atlas.example
Subject: Twoje konto zostanie zablokowane
Authentication-Results: mx.atlas.example; spf=pass smtp.mailfrom=atlas-exarnple.example; dkim=none; dmarc=none header.from=atlas-exarnple.example
Content-Type: text/html; charset=utf-8

<p>Konto zostanie zablokowane w ciągu 24 godzin. Zaloguj się: <a href="https://login.atlas-exarnple.example/sso">https://login.atlas.example/sso</a></p>
""",
"spoof": """From: Atlas Kadry <kadry@atlas.example>
Return-Path: <x@bulk-sender.example>
To: ola@atlas.example
Subject: Nowy regulamin premii - ostatnie ostrzeżenie
Authentication-Results: mx.atlas.example; spf=fail smtp.mailfrom=bulk-sender.example; dkim=fail header.d=atlas.example; dmarc=fail header.from=atlas.example
Content-Type: multipart/mixed; boundary="b1"

--b1
Content-Type: text/plain; charset=utf-8

W załączniku regulamin premii. Otwórz natychmiast.
--b1
Content-Type: application/octet-stream; name="regulamin_premii.iso"
Content-Disposition: attachment; filename="regulamin_premii.iso"

AAAA
--b1--
""",
"punycode": """From: Faktury <faktury@xn--atls-7na.example>
Return-Path: <faktury@xn--atls-7na.example>
To: marek@atlas.example
Subject: Faktura 2026/11/0457
Authentication-Results: mx.atlas.example; spf=pass smtp.mailfrom=xn--atls-7na.example; dkim=pass header.d=xn--atls-7na.example; dmarc=pass header.from=xn--atls-7na.example
Content-Type: text/html; charset=utf-8

<p>Faktura do zapłaty: <a href="https://xn--atls-7na.example/faktura/0457">Pobierz fakturę z portalu Atlas</a></p>
""",
}


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self._href, self._text = [], None, ""

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self._href, self._text = dict(attrs).get("href", ""), ""

    def handle_data(self, data):
        if self._href is not None:
            self._text += data

    def handle_endtag(self, tag):
        if tag == "a" and self._href is not None:
            self.links.append((self._text.strip(), self._href))
            self._href = None


def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def skeleton(s):
    return s.replace("rn", "m").replace("0", "o").replace("1", "l").replace("-", "")


def domain(addr):
    return parseaddr(addr)[1].rsplit("@", 1)[-1].lower() if addr else ""


def host(url):
    m = re.match(r"https?://([^/]+)", url)
    return m.group(1).lower() if m else ""


def analyze(raw):
    m = message_from_string(raw)
    sig, score = [], 0
    ar = m.get("Authentication-Results", "")
    res = dict(re.findall(r"(spf|dkim|dmarc)=(\w+)", ar))
    frm, disp = domain(m["From"]), parseaddr(m["From"])[0]
    if res.get("dmarc") == "fail":
        sig.append(("DMARC fail dla domeny From", 3)); score += 3
    if res.get("spf") == "fail":
        sig.append(("SPF fail", 1)); score += 1
    rt = domain(m.get("Reply-To"))
    if rt and rt != frm:
        sig.append((f"Reply-To {rt} ≠ From {frm}", 2)); score += 2
    rp = domain(m.get("Return-Path"))
    base = frm.split(".", 1)[0] if frm else ""
    if frm != OWN and not frm.endswith("." + OWN):
        sk = skeleton(frm.replace(".example", "")); own_sk = skeleton(OWN.replace(".example", ""))
        if frm.startswith("xn--") or ".xn--" in frm:
            dec = frm.encode().decode("idna")
            sig.append((f"domena punycode {frm} = {dec}", 2)); score += 2
            if lev(skeleton(dec.replace(".example", "")), own_sk) <= 2:
                sig.append(("domena IDN podobna do atlas.example", 3)); score += 3
        elif sk == own_sk or lev(sk, own_sk) <= 2 or own_sk in sk:
            sig.append((f"domena podobna do {OWN}: {frm}", 3)); score += 3
        if disp in EXEC_NAMES:
            sig.append((f"nazwa członka zarządu z domeny zewnętrznej {frm}", 2)); score += 2
    body = ""
    attachments = []
    for part in m.walk():
        fn = part.get_filename()
        if fn:
            attachments.append(fn)
        elif part.get_content_maintype() == "text":
            body += part.get_payload()  # bez Content-Transfer-Encoding: tekst wprost
    p = Links()
    p.feed(body)
    for text, href in p.links:
        th, hh = host(text), host(href)
        if th and th != hh:
            sig.append((f"tekst linku {th} ≠ cel {hh}", 3)); score += 3
        elif not th and hh and not (hh == OWN or hh.endswith("." + OWN)):
            sig.append((f"link do domeny zewnętrznej {hh}", 1)); score += 1
    for fn in attachments:
        if fn.lower().endswith(RISKY_EXT):
            sig.append((f"ryzykowny załącznik {fn}", 3)); score += 3
    low = (m["Subject"] + " " + body).lower()
    urg = [w for w in URGENT if w in low]
    if urg:
        pts = min(2, len(urg))
        sig.append((f"presja/manipulacja: {', '.join(urg)}", pts)); score += pts
    return dict(subject=m["Subject"], from_=m["From"], auth=res, score=score, verdict="podejrzana" if score >= 5 else "bez znamion",
                signals=sig, links=p.links, attachments=attachments, return_path=rp, from_domain=frm)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    R = {k: analyze(v) for k, v in MSGS.items()}
    assert R["newsletter"]["verdict"] == "bez znamion" and R["newsletter"]["score"] == 0
    assert all(R[k]["verdict"] == "podejrzana" for k in ("bec", "lookalike", "spoof", "punycode"))
    assert "xn--atls-7na.example".encode().decode("idna") == "atlás.example"
    scores = {k: v["score"] for k, v in R.items()}
    assert scores == {"newsletter": 0, "bec": 6, "lookalike": 8, "spoof": 9, "punycode": 6}, scores
    out = dict(results=R, scores=scores, lev_lookalike=lev(skeleton("atlas-exarnple"), skeleton("atlas")),
               lev_raw=lev("atlas-exarnple", "atlas-example"), idn="atlás.example")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for k, r in R.items():
        print(f"== {k}: {r['subject']} — wynik {r['score']} → {r['verdict']}")
        print(f"   From: {r['from_']}  auth: {r['auth']}")
        for s, pts in r["signals"]:
            print(f"   +{pts} {s}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
