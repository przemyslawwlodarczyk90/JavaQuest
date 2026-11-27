"""Lab 15/03: aktorzy zagrożeń i powierzchnia ataku — inwentarz z wyniku skanowania i priorytety.

Wynik syntetycznego rozpoznania zewnętrznego (jak z nmap/ASM) dla Atlas porównany z CMDB:
  - usługi wystawione do Internetu, partnerów i sieci wewnętrznej,
  - wynik ryzyka = ekspozycja (Internet 3, partner 2, wewnątrz 1)
                   × wpływ (klasa danych: publiczne 1, wewnętrzne 2, poufne 3, ściśle tajne 4)
                   × słabość (brak uwierzytelnienia 3, słabe 2, silne 1),
  - shadow IT: zasoby widoczne w skanie, nieobecne w CMDB,
  - redukcja powierzchni: wpływ zamknięcia lub zabezpieczenia wybranych usług,
  - profile aktorów zagrożeń (CompTIA Security+): zasoby, wyrafinowanie, motywacje.
Adresy z RFC 5737/1918, nazwy z RFC 2606. Uruchom: python -I ns15_03_attack_surface_lab.py [--json]
"""
import json
import sys

EXPOSURE = {"Internet": 3, "partner": 2, "wewnątrz": 1}
DATA = {"publiczne": 1, "wewnętrzne": 2, "poufne": 3, "ściśle tajne": 4}
AUTH = {"brak": 3, "słabe": 2, "silne": 1}

SCAN = [  # host, port, usługa, ekspozycja, klasa danych, uwierzytelnienie
    ("www.atlas.example", 443, "nginx (strona)", "Internet", "publiczne", "brak"),
    ("api.atlas.example", 443, "Spring Boot API", "Internet", "poufne", "silne"),
    ("api.atlas.example", 8081, "Spring Boot Actuator", "Internet", "wewnętrzne", "brak"),
    ("vpn.atlas.example", 443, "brama VPN", "Internet", "ściśle tajne", "silne"),
    ("mail.atlas.example", 25, "SMTP", "Internet", "poufne", "brak"),
    ("jenkins-old.atlas.example", 8080, "Jenkins 2.150", "Internet", "poufne", "słabe"),
    ("sftp.atlas.example", 22, "SFTP dla partnerów", "partner", "poufne", "słabe"),
    ("grafana.atlas.example", 3000, "Grafana", "Internet", "wewnętrzne", "słabe"),
    ("db-replica.atlas.internal", 5432, "PostgreSQL", "wewnątrz", "ściśle tajne", "słabe"),
    ("files.atlas.example", 443, "bucket z raportami (publiczny odczyt)", "Internet", "poufne", "brak"),
]
CMDB = {"www.atlas.example", "api.atlas.example", "vpn.atlas.example", "mail.atlas.example", "sftp.atlas.example",
        "db-replica.atlas.internal"}

ACTORS = {
    "państwowy (APT)": dict(where="zewnętrzny", resources="bardzo duże", skill="bardzo wysokie", motive="szpiegostwo, wpływ polityczny, sabotaż"),
    "przestępczość zorganizowana": dict(where="zewnętrzny", resources="duże", skill="wysokie", motive="zysk finansowy (ransomware, wyłudzenia)"),
    "haktywista": dict(where="zewnętrzny", resources="małe–średnie", skill="różne", motive="ideologia, rozgłos (DDoS, defacement, wycieki)"),
    "insider": dict(where="wewnętrzny", resources="dostęp i wiedza", skill="różne", motive="zemsta, zysk, niedbalstwo"),
    "atakujący bez umiejętności": dict(where="zewnętrzny", resources="małe", skill="niskie (gotowe narzędzia)", motive="ciekawość, rozgłos"),
    "shadow IT": dict(where="wewnętrzny", resources="—", skill="—", motive="wygoda (nie jest atakiem, ale tworzy powierzchnię)"),
}


def score(row):
    return EXPOSURE[row[3]] * DATA[row[4]] * AUTH[row[5]]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rows = [dict(host=r[0], port=r[1], svc=r[2], exp=r[3], data=r[4], auth=r[5], score=score(r)) for r in SCAN]
    ranked = sorted(rows, key=lambda r: (-r["score"], r["host"]))
    total = sum(r["score"] for r in rows)
    internet = [r for r in rows if r["exp"] == "Internet"]
    shadow = sorted({r["host"] for r in rows} - CMDB)
    # plan redukcji: zamknąć Actuator i stary Jenkins, bucket prywatny + podpisane URL, Grafana za SSO/VPN
    fixes = {
        ("api.atlas.example", 8081): None,
        ("jenkins-old.atlas.example", 8080): None,
        ("files.atlas.example", 443): ("Internet", "poufne", "silne"),
        ("grafana.atlas.example", 3000): ("wewnątrz", "wewnętrzne", "silne"),
    }
    after = []
    for r in rows:
        key = (r["host"], r["port"])
        if key in fixes:
            if fixes[key] is None:
                continue
            e, d, a = fixes[key]
            after.append(dict(r, exp=e, data=d, auth=a, score=EXPOSURE[e] * DATA[d] * AUTH[a]))
        else:
            after.append(r)
    total_after = sum(r["score"] for r in after)
    reduction = round(100 * (total - total_after) / total, 1)
    assert [r["score"] for r in ranked[:4]] == [27, 27, 18, 18] and ranked[0]["host"] == "files.atlas.example"
    assert shadow == ["files.atlas.example", "grafana.atlas.example", "jenkins-old.atlas.example"]
    assert total == 152 and total_after == 88 and len(internet) == 8
    out = dict(rows=rows, ranked=ranked, total=total, total_after=total_after, reduction=reduction, shadow=shadow,
               internet=len(internet), services=len(rows), actors=ACTORS, after=len(after))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for r in ranked:
        print(f"{r['score']:>3}  {r['host']:28}{r['port']:>5}  {r['svc']:38} {r['exp']:9} {r['data']:13} {r['auth']}")
    print(f"\nSuma: {total}; po planie redukcji: {total_after} (−{reduction}%)")
    print("Shadow IT (brak w CMDB):", shadow)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
