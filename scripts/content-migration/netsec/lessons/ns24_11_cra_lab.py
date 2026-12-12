"""Lab 24/11: Cyber Resilience Act (rozporządzenie (UE) 2024/2847) dla zespołu Java — bez Dockera.

1) Pobiera polski tekst CRA z repozytorium Urzędu Publikacji UE (Cellar) i wyciąga z niego (z asercjami): zasadnicze wymagania z załącznika I (część I lit. a–m,
   część II pkt 1–8), listy produktów ważnych klasy I i II (załącznik III) i krytycznych (załącznik IV), terminy zgłoszeń z art. 14,
   kary z art. 64, daty stosowania z art. 71, okres wsparcia i dostępność aktualizacji z art. 13.
2) Ocenia pięć przykładowych produktów zespołu Java: zakres, klasa, ścieżka oceny zgodności, luki wobec załącznika I,
   okres wsparcia; liczy terminy zgłoszeń dla konkretnej podatności i incydentu oraz górne granice kar.
Dane produktów są fikcyjne (przykład szkoleniowy), tekst prawa — prawdziwy. To nie jest porada prawna.
Uruchom: python -I ns24_11_cra_lab.py [--json]
"""
import datetime as dt
import html
import json
import re
import sys
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
# Cellar Urzędu Publikacji UE — ten sam akt co na EUR-Lex, ale bez ochrony przed automatami (EUR-Lex odpowiada 202 bez treści)
URL = "https://publications.europa.eu/resource/celex/32024R2847"


def text():
    raw = urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "lab-client", "Accept": "application/xhtml+xml", "Accept-Language": "pol"}), timeout=120).read().decode("utf-8")
    t = html.unescape(re.sub(r"<[^>]+>", "\n", raw))
    t = re.sub(r"[ \t\xa0]+", " ", t)
    return re.sub(r"\n\s*\n+", "\n", t)


def between(t, a, b):
    i = t.index(a)
    return t[i:t.index(b, i)]


def items(section, pat):
    return [(m.group(1), re.sub(r"\s+", " ", m.group(2)).strip(" ;.")) for m in re.finditer(pat, section)]


def find(t, pattern, what):
    m = re.search(pattern, t)
    if not m:
        raise SystemExit("Nie znaleziono w tekście CRA: " + what)
    return re.sub(r"\s+", " ", m.group(0))


def add_month(d):
    y, mth = (d.year + (d.month // 12), d.month % 12 + 1)
    return d.replace(year=y, month=mth)


# Wymagania załącznika I → skrót dla checklisty (klucz = litera części I lub numer części II)
SKROT = {
    "a": "brak znanych podatności przy wydaniu", "b": "bezpieczna konfiguracja domyślna + reset", "c": "aktualizacje zabezpieczeń (domyślnie automatyczne, opt-out)",
    "d": "kontrola dostępu i uwierzytelnianie", "e": "poufność (szyfrowanie danych i transmisji)", "f": "integralność danych, poleceń i konfiguracji",
    "g": "minimalizacja danych", "h": "dostępność, odporność na DoS", "i": "brak negatywnego wpływu na inne sieci", "j": "ograniczona powierzchnia ataku",
    "k": "łagodzenie skutków wykorzystania", "l": "rejestrowanie zdarzeń bezpieczeństwa", "m": "bezpieczne usuwanie danych",
    "1": "SBOM (co najmniej zależności najwyższego poziomu)", "2": "szybkie poprawki, oddzielnie od funkcji", "3": "regularne testy bezpieczeństwa",
    "4": "publiczne informacje o naprawionych podatnościach", "5": "polityka skoordynowanego ujawniania (CVD)", "6": "adres do zgłaszania podatności",
    "7": "bezpieczna dystrybucja aktualizacji", "8": "bezpłatne aktualizacje z komunikatami doradczymi",
}

# Fikcyjne produkty zespołu Java; status: T = spełnione z dowodem, C = częściowo, N = brak
PRODUKTY = [
    {"id": "KasaPOS", "opis": "aplikacja desktopowa JavaFX dla sklepów (sprzedaż, drukarka fiskalna), sprzedawana z licencją", "komercyjny": True,
     "funkcje": [], "uzytkowanie_lat": 4, "wprowadzenie": "2028-02-01",
     "stan": {"a": "T", "b": "C", "c": "N", "d": "T", "e": "C", "f": "T", "g": "T", "h": "T", "i": "T", "j": "C", "k": "C", "l": "N", "m": "N",
              "1": "T", "2": "N", "3": "C", "4": "N", "5": "N", "6": "N", "7": "C", "8": "T"}},
    {"id": "BramkaDom", "opis": "domowa bramka IoT: router Wi-Fi z serwerem VPN i aplikacją zarządzającą w Javie (Spring Boot na Linuksie)", "komercyjny": True,
     "funkcje": [("I", "12"), ("I", "5")], "uzytkowanie_lat": 8, "wprowadzenie": "2027-11-15",
     "stan": {"a": "C", "b": "N", "c": "C", "d": "C", "e": "T", "f": "C", "g": "T", "h": "C", "i": "C", "j": "N", "k": "C", "l": "C", "m": "T",
              "1": "C", "2": "C", "3": "C", "4": "N", "5": "N", "6": "C", "7": "T", "8": "T"}},
    {"id": "SejfHasel", "opis": "menedżer haseł (desktop + rozszerzenie przeglądarki), abonament", "komercyjny": True,
     "funkcje": [("I", "3")], "uzytkowanie_lat": 6, "wprowadzenie": "2028-01-10",
     "stan": {k: "T" for k in SKROT} | {"l": "C", "4": "C"}},
    {"id": "PortalKlienta", "opis": "aplikacja webowa SaaS (Spring Boot) dostępna tylko przez przeglądarkę, bez oprogramowania u klienta", "komercyjny": True,
     "saas": True, "funkcje": [], "uzytkowanie_lat": 0, "wprowadzenie": None, "stan": {}},
    {"id": "json-mini", "opis": "biblioteka open source na GitHubie rozwijana po godzinach przez jedną osobę, bez sprzedaży i wsparcia płatnego", "komercyjny": False,
     "funkcje": [], "uzytkowanie_lat": 0, "wprowadzenie": None, "stan": {}},
]


def main():
    t = text()
    zal1 = between(t, "ZAŁĄCZNIK I\nZASADNICZE", "ZAŁĄCZNIK II\nINFORMACJE")
    cz1 = between(zal1, "Część I", "Część II")
    cz2 = zal1[zal1.index("Część II"):]
    req1 = items(cz1, r"\n([a-m])\)\n([^\n]+)")
    req2 = items(cz2, r"\n([1-8])\)\n([^\n]+)")
    zal3 = between(t, "ZAŁĄCZNIK III\nWAŻNE", "ZAŁĄCZNIK IV\nPRODUKTY")
    k1 = items(between(zal3, "Klasa I\n", "Klasa II"), r"\n(\d{1,2})\.\n([^\n]+)")
    k2 = items(zal3[zal3.index("Klasa II"):], r"\n(\d)\.\n([^\n]+)")
    zal4 = items(between(t, "ZAŁĄCZNIK IV\nPRODUKTY", "ZAŁĄCZNIK V\nDEKLARACJA"), r"\n(\d)\. ?\n([^\n]+)")
    assert len(req1) == 13 and len(req2) == 8 and len(k1) == 19 and len(k2) == 4 and len(zal4) == 3, (len(req1), len(req2), len(k1), len(k2), len(zal4))
    k1d, k2d = dict(k1), dict(k2)
    prawo = {
        "wczesne_ostrzezenie": find(t, r"wczesne ostrzeżenie o aktywnie wykorzystywanej podatności, bez zbędnej zwłoki, a w każdym razie w ciągu 24 godzin", "24 h"),
        "zgloszenie_72h": find(t, r"zgłoszenie podatności, bez zbędnej zwłoki, a w każdym razie w ciągu 72 godzin", "72 h"),
        "raport_14_dni": find(t, r"sprawozdanie końcowe, nie później niż 14 dni po udostępnieniu środka naprawczego lub łagodzącego", "14 dni"),
        "raport_incydent_miesiac": find(t, r"sprawozdanie końcowe – w terminie jednego miesiąca od zgłoszenia incydentu", "1 miesiąc"),
        "kara_1": find(t, r"Niezgodność z zasadniczymi wymaganiami[\s\S]{0,300}?do 15 000 000 EUR[\s\S]{0,300}?2,5 %", "kara 15 mln"),
        "kara_2": find(t, r"do 10 000 000 EUR[\s\S]{0,300}?2 %", "kara 10 mln"),
        "kara_3": find(t, r"[^0-9 ] do 5 000 000 EUR[\s\S]{0,300}?1 %", "kara 5 mln"),
        "stosowanie": find(t, r"Niniejsze rozporządzenie stosuje się od dnia 11 grudnia 2027 r\.", "11.12.2027"),
        "art14_od": find(t, r"Art\. 14 stosuje się jednak od dnia 11 września 2026 r\.", "11.09.2026"),
        "notyfikacja_od": find(t, r"rozdział IV \(art\. 35–51\) stosuje się od dnia 11 czerwca 2026 r", "11.06.2026"),
        "wsparcie_5_lat": find(t, r"okres wsparcia wynosi co najmniej pięć lat\. Jeżeli oczekuje się[^.]*\.", "5 lat"),
        "aktualizacje_10_lat": find(t, r"przez okres co najmniej 10 lat lub przez pozostałą część okresu wsparcia, w zależności od tego, który z tych okresów jest dłuższy", "10 lat"),
        "art14_stare_produkty": find(t, r"obowiązki określone w art\. 14 stosuje się do wszystkich produktów z elementami cyfrowymi[^\n]*?przed dniem 11 grudnia 2027 r\.", "art. 69 ust. 3"),
    }
    # ocena produktów
    oceny = []
    for p in PRODUKTY:
        o = {"id": p["id"], "opis": p["opis"]}
        if p.get("saas"):
            o.update(zakres="poza zakresem (SaaS bez oprogramowania u klienta — przetwarzanie zdalne podlega CRA tylko jako część produktu; dla usługi: NIS2/KSC, RODO)", klasa=None)
        elif not p["komercyjny"]:
            o.update(zakres="poza zakresem (oprogramowanie open source poza działalnością handlową); fundacja wspierająca projekt komercyjnie używany byłaby „stewardem” (art. 24, lżejsze obowiązki)", klasa=None)
        else:
            kl = "domyślna"
            if any(k == "II" for k, _ in p["funkcje"]):
                kl = "ważny klasy II"
            elif p["funkcje"]:
                kl = "ważny klasy I"
            sciezka = {"domyślna": "kontrola wewnętrzna (moduł A) — samoocena producenta",
                       "ważny klasy I": "moduł A tylko przy pełnym zastosowaniu norm zharmonizowanych/wspólnych specyfikacji/certyfikacji UE; inaczej badanie typu UE (B+C) lub pełne zapewnienie jakości (H) z jednostką notyfikowaną",
                       "ważny klasy II": "badanie typu UE (B+C) lub pełne zapewnienie jakości (H) z jednostką notyfikowaną albo europejski certyfikat cyberbezpieczeństwa"}[kl]
            luki = [{"wym": k, "opis": SKROT[k], "stan": v} for k, v in p["stan"].items() if v != "T"]
            start = dt.date.fromisoformat(p["wprowadzenie"])
            lata = max(5, p["uzytkowanie_lat"]) if p["uzytkowanie_lat"] >= 5 else p["uzytkowanie_lat"]
            koniec = start.replace(year=start.year + lata)
            przed = start < dt.date(2027, 12, 11)
            o["przejsciowe"] = ("wprowadzony przed 11.12.2027: wymagania zasadnicze dopiero po istotnej modyfikacji (art. 69 ust. 2), "
                                "ale zgłaszanie z art. 14 obowiązuje (art. 69 ust. 3)") if przed else None
            o.update(zakres="w zakresie (produkt z elementami cyfrowymi wprowadzany do obrotu w UE)", klasa=kl, sciezka=sciezka,
                     funkcje=[f"załącznik III klasa {k} pkt {n}: {(k1d if k == 'I' else k2d)[n]}" for k, n in p["funkcje"]],
                     luki=luki, spelnione=sum(v == "T" for v in p["stan"].values()), wymagan=len(p["stan"]),
                     wsparcie={"od": p["wprowadzenie"], "lat": lata, "do": koniec.isoformat(),
                               "uzasadnienie": "okres użytkowania krótszy niż 5 lat" if p["uzytkowanie_lat"] < 5 else f"oczekiwany okres użytkowania {p['uzytkowanie_lat']} lat (min. 5)"})
        oceny.append(o)
    # terminy: aktywnie wykorzystywana podatność w BramkaDom i poważny incydent
    tz = dt.timezone(dt.timedelta(hours=1))
    wiedza = dt.datetime(2027, 12, 14, 9, 30, tzinfo=tz)
    poprawka = dt.datetime(2027, 12, 19, 16, 0, tzinfo=tz)
    inc = dt.datetime(2028, 1, 10, 8, 0, tzinfo=tz)
    f = lambda d: d.strftime("%Y-%m-%d %H:%M")
    terminy = {
        "podatnosc": {"wiedza": f(wiedza), "wczesne_ostrzezenie": f(wiedza + dt.timedelta(hours=24)), "zgloszenie": f(wiedza + dt.timedelta(hours=72)),
                      "poprawka": f(poprawka), "raport_koncowy": f(poprawka + dt.timedelta(days=14))},
        "incydent": {"wiedza": f(inc), "wczesne_ostrzezenie": f(inc + dt.timedelta(hours=24)), "zgloszenie": f(inc + dt.timedelta(hours=72)),
                     "raport_koncowy": f(add_month(inc + dt.timedelta(hours=72)))},
        "aktualizacja": {"wydana": "2030-05-04", "koniec_wsparcia": "2035-11-15",
                         "dostepna_do": max(dt.date(2040, 5, 4), dt.date(2035, 11, 15)).isoformat()},
    }
    kary = []
    for obrot in [80_000_000, 400_000_000, 2_000_000_000]:
        kary.append({"obrot_EUR": obrot, "wymagania_art13_14": max(15_000_000, int(obrot * 0.025)), "inne_obowiazki": max(10_000_000, int(obrot * 0.02)),
                     "nieprawdziwe_informacje": max(5_000_000, int(obrot * 0.01))})
    out = {"zrodlo": URL, "wymagania_cz1": req1, "wymagania_cz2": req2, "klasa_I": k1, "klasa_II": k2, "krytyczne": zal4,
           "prawo": prawo, "oceny": oceny, "terminy": terminy, "kary": kary, "dzis": dt.date.today().isoformat()}
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
