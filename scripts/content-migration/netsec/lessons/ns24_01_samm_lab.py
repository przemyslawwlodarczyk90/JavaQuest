"""Lab 24/01: ocena dojrzałości zespołu w OWASP SAMM 2 na oficjalnym modelu (repozytorium owaspsamm/core)
i wybór 3 usprawnień na kwartał; mapowanie na praktyki NIST SSDF (SP 800-218 v1.1).

Model (90 pytań, 15 praktyk, 30 strumieni) pobierany z GitHub jako zip przypiętego commitu; YAML czytany przez
PyYAML instalowany do katalogu tymczasowego. Odpowiedzi zespołu „Sklep” (8 osób, Spring Boot, CI z 23/15)
są zapisane w labie — punktacja jak w SAMM Toolbox: wartość odpowiedzi 0 / 0,25 / 0,5 / 1, wynik strumienia =
suma poziomów 1–3 (0–3), praktyki = średnia strumieni A i B, funkcji = średnia praktyk.
Uruchom: python -I ns24_01_samm_lab.py [--json]
"""
import io
import shutil
import json
import os
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
SHA = "bc2b5474ab"   # commit owaspsamm/core z 2026-07-06
UA = {"User-Agent": "lab-client"}

# Odpowiedzi zespołu: indeks odpowiedzi 0..3 (No / some / half / most-all) dla każdego pytania <praktyka>-<poziom>-<strumień>.
# Zespół ma CI z SAST/SCA/sekretami (23/15), testy regresji bezpieczeństwa (23/16), ale słabe wymagania, modelowanie
# zagrożeń, metryki i reagowanie na incydenty.
ANSWERS = {
    "G-SM": [1, 1, 0, 0, 0, 0], "G-PC": [1, 0, 0, 0, 0, 0], "G-EG": [2, 1, 1, 0, 0, 0],
    "D-TA": [1, 0, 0, 0, 0, 0], "D-SR": [1, 2, 0, 1, 0, 0], "D-SA": [2, 2, 1, 1, 0, 0],
    "I-SB": [3, 3, 2, 3, 1, 0], "I-SD": [3, 2, 2, 1, 0, 0], "I-DM": [2, 1, 1, 0, 0, 0],
    "V-AA": [1, 0, 0, 0, 0, 0], "V-RT": [2, 1, 2, 0, 0, 0], "V-ST": [3, 2, 2, 1, 0, 0],
    "O-IM": [1, 0, 0, 0, 0, 0], "O-EM": [2, 2, 1, 1, 0, 0], "O-OM": [1, 1, 0, 0, 0, 0],
}
# kolejność w listach: 1-A, 1-B, 2-A, 2-B, 3-A, 3-B
ORDER = [(1, "A"), (1, "B"), (2, "A"), (2, "B"), (3, "A"), (3, "B")]

# Ryzyko biznesowe luki w praktyce dla tego zespołu (1–3) i koszt wejścia na następny poziom (1–3, osobotygodnie) — założenia labu
RISK = {"D-TA": 3, "D-SR": 3, "O-IM": 3, "I-DM": 2, "G-SM": 2, "G-EG": 2, "V-AA": 2, "O-OM": 2, "G-PC": 2,
        "D-SA": 2, "V-RT": 2, "O-EM": 1, "V-ST": 1, "I-SD": 1, "I-SB": 1}
COST = {"D-TA": 1, "D-SR": 1, "O-IM": 1, "I-DM": 1, "G-SM": 2, "G-EG": 2, "V-AA": 2, "O-OM": 2, "G-PC": 3,
        "D-SA": 2, "V-RT": 2, "O-EM": 2, "V-ST": 2, "I-SD": 2, "I-SB": 3}

# NIST SSDF 1.1: 19 praktyk w 4 grupach i najbliższe praktyki SAMM (mapowanie labu, uproszczone)
SSDF = {
    "PO.1 Wymagania bezpieczeństwa dla wytwarzania": ["G-PC", "D-SR"],
    "PO.2 Role i odpowiedzialności, szkolenia": ["G-EG", "G-SM"],
    "PO.3 Łańcuch narzędzi wspierający bezpieczeństwo": ["I-SB"],
    "PO.4 Kryteria kontroli bezpieczeństwa (metryki)": ["G-SM"],
    "PO.5 Bezpieczne środowiska wytwarzania": ["I-SB", "O-EM"],
    "PS.1 Ochrona kodu przed nieuprawnionym dostępem": ["I-SB"],
    "PS.2 Weryfikacja integralności wydań": ["I-SD"],
    "PS.3 Archiwizacja i ochrona każdego wydania (SBOM)": ["I-SB", "I-SD"],
    "PW.1 Projekt spełniający wymagania, analiza ryzyka": ["D-TA", "D-SA"],
    "PW.2 Przegląd projektu": ["V-AA"],
    "PW.4 Ponowne użycie bezpiecznych komponentów": ["D-SA", "I-SB"],
    "PW.5 Bezpieczne praktyki kodowania": ["G-EG"],
    "PW.6 Konfiguracja kompilacji i buildu": ["I-SB"],
    "PW.7 Przegląd i analiza kodu": ["V-ST"],
    "PW.8 Testy wykonywalnego kodu": ["V-ST", "V-RT"],
    "PW.9 Bezpieczne ustawienia domyślne": ["O-EM", "D-SA"],
    "RV.1 Identyfikacja i potwierdzanie podatności": ["I-DM", "O-IM"],
    "RV.2 Ocena, priorytety i naprawa": ["I-DM"],
    "RV.3 Analiza przyczyn źródłowych": ["I-DM", "O-IM"],
}


def load_model(tmp):
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(tmp, "py"), "pyyaml==6.0.3"],
                   check=True, capture_output=True)
    sys.path.insert(0, os.path.join(tmp, "py"))
    import yaml
    data = urllib.request.urlopen(urllib.request.Request(f"https://codeload.github.com/owaspsamm/core/zip/{SHA}", headers=UA), timeout=60).read()
    z = zipfile.ZipFile(io.BytesIO(data))
    m = {}
    for n in z.namelist():
        parts = n.split("/")
        if len(parts) == 4 and parts[1] == "model" and n.endswith(".yml"):
            m.setdefault(parts[2], {})[parts[3][:-4]] = yaml.safe_load(z.read(n))
    return m, len(data)


def main():
    tmp = tempfile.mkdtemp(prefix="ns2401_")
    try:
        m, size = load_model(tmp)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    funcs = {f["id"]: f["name"] for f in m["business_functions"].values()}
    pr = {}
    for key, p in m["security_practices"].items():
        code = key[0] + "-" + p["shortName"]
        pr[code] = {"nazwa": p["name"], "funkcja": funcs[p["function"]]}
    answer_sets = {a["id"]: a["values"] for a in m["answer_sets"].values()}
    acts = m["activities"]
    streams = {s["id"]: s["name"] for s in m["streams"].values()}
    res, qcount = {}, 0
    for code, answers in ANSWERS.items():
        stream_score = {"A": 0.0, "B": 0.0}
        nxt = []
        for (lvl, st), idx in zip(ORDER, answers):
            q = m["questions"][f"{code}-{lvl}-{st}"]
            vals = sorted(answer_sets[q["answerSet"]], key=lambda x: x["value"])
            stream_score[st] += vals[idx]["value"]
            qcount += 1
            a = acts[f"{code}-{lvl}-{st}"]
            if vals[idx]["value"] < 1:
                nxt.append({"poziom": lvl, "strumien": st, "nazwa_strumienia": streams[a["stream"]], "aktywnosc": a["title"],
                            "pytanie": q["text"], "odpowiedz": vals[idx]["text"], "kryteria": q.get("quality") or []})
        score = round((stream_score["A"] + stream_score["B"]) / 2, 3)
        res[code] = {**pr[code], "A": stream_score["A"], "B": stream_score["B"], "wynik": score, "luki": nxt[:2]}
    fun = {}
    for code, r in res.items():
        fun.setdefault(r["funkcja"], []).append(r["wynik"])
    fun = {k: round(sum(v) / len(v), 3) for k, v in fun.items()}
    overall = round(sum(r["wynik"] for r in res.values()) / len(res), 3)
    # priorytet usprawnienia: ryzyko × luka do poziomu 1 lub następnego / koszt
    ranking = []
    for code, r in res.items():
        target = min(3, int(r["wynik"]) + 1)
        gap = round(target - r["wynik"], 3)
        ranking.append({"praktyka": code, "nazwa": r["nazwa"], "wynik": r["wynik"], "cel": target, "luka": gap,
                        "ryzyko": RISK[code], "koszt": COST[code], "priorytet": round(RISK[code] * gap / COST[code], 3),
                        "pierwsza_aktywnosc": (r["luki"] or [{}])[0]})
    ranking.sort(key=lambda x: (-x["priorytet"], x["praktyka"]))
    ssdf = {k: {"samm": v, "pokrycie": round(sum(res[c]["wynik"] for c in v) / len(v), 2)} for k, v in SSDF.items()}
    out = {
        "model": {"commit": SHA, "zip_B": size, "funkcje": len(m["business_functions"]), "praktyki": len(m["security_practices"]),
                  "strumienie": len(m["streams"]), "pytania": len(m["questions"]), "aktywnosci": len(m["activities"]),
                  "zestawy_odpowiedzi": len(m["answer_sets"])},
        "ocenione_pytania": qcount, "praktyki": res, "funkcje": fun, "ogolny": overall,
        "ranking": ranking, "top3": ranking[:3], "ssdf": ssdf,
        "ssdf_najslabsze": sorted(ssdf.items(), key=lambda kv: kv[1]["pokrycie"])[:5],
    }
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
