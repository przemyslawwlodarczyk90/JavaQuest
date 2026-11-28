"""Lab 09/10 (Boss): maraton diagnozy — sześć kolejnych zepsutych środowisk (kontener netsec-ns09:2, scenariusz
ns09_10_marathon_lab.sh). Topologia cli — rtr — srv. Etapy: (1) usługa na 127.0.0.1, (2) zła brama na serwerze,
(3) DROP w zaporze serwera, (4) TLS bez certyfikatu pośredniego, (5) czarna dziura MTU z zablokowanym ICMP,
(6) martwy pierwszy resolver. Dla każdego: objaw, dowód z narzędzia, naprawa, weryfikacja.
Uruchom: python -I ns09_10_marathon_lab.py [--json]   (wymaga Dockera)
"""
import base64
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns09_10_marathon_lab.sh", timeout=300)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace").strip() for k, v in raw.items()}
    first = lambda s: s.splitlines()[0] if s else ""
    lastl = lambda s: s.splitlines()[-1] if s else ""
    st = {
        "1": dict(name="usługa na 127.0.0.1", symptom=first(r["s1_symptom"]), evidence=re.sub(r"\s+", " ", r["s1_evidence"]), fixed=r["s1_fixed"]),
        "2": dict(name="zła brama serwera", symptom=first(r["s2_symptom"]), evidence=re.sub(r"\s+", " ", r["s2_evidence"]), fixed=r["s2_fixed"]),
        "3": dict(name="DROP w zaporze", symptom=first(r["s3_symptom"]), evidence=[re.sub(r"^\S+ ", "", l.strip())[:110] for l in r["s3_evidence"].splitlines()], fixed=r["s3_fixed"]),
        "4": dict(name="brak certyfikatu pośredniego", symptom=first(r["s4_symptom"]), evidence=[l.strip() for l in r["s4_evidence"].splitlines()],
                  fixed=r["s4_fixed"], fixed_chain=[l.strip() for l in r["s4_fixed_chain"].splitlines()]),
        "5": dict(name="czarna dziura MTU", symptom_small=r["s5_symptom_small"], symptom=first(r["s5_symptom_big"]), symptom_status=lastl(r["s5_symptom_big"]),
                  evidence=[l.strip() for l in r["s5_evidence"].splitlines()], fixed=r["s5_fixed"], rule=r["s5_fix_rule"].strip()),
        "6": dict(name="martwy pierwszy resolver", symptom=r["s6_symptom"], evidence=[l.strip() for l in r["s6_evidence"].splitlines()], fixed=r["s6_fixed"]),
    }
    ok = lambda s: s.startswith("200")
    assert "Could not connect" in st["1"]["symptom"] and "127.0.0.1:8080" in st["1"]["evidence"] and ok(st["1"]["fixed"])
    assert "timed out" in st["2"]["symptom"] and "INCOMPLETE" in st["2"]["evidence"] and ok(st["2"]["fixed"])
    assert "timed out" in st["3"]["symptom"] and any("Flags [S]" in l for l in st["3"]["evidence"]) and ok(st["3"]["fixed"])
    assert "(60)" in st["4"]["symptom"] and any("21" in l for l in st["4"]["evidence"]) and ok(st["4"]["fixed"]) and any("(ok)" in l for l in st["4"]["fixed_chain"])
    assert ok(st["5"]["symptom_small"]) and "0 out of 300000" in st["5"]["symptom"] and st["5"]["fixed"].startswith("200/300000B") and "1360" in st["5"]["rule"]
    dns = lambda s: float(re.search(r"dns=([\d.]+)s", s).group(1))
    assert dns(st["6"]["symptom"]) >= 1.9 and dns(st["6"]["fixed"]) < 0.1
    st["6"]["dns_before"], st["6"]["dns_after"] = dns(st["6"]["symptom"]), dns(st["6"]["fixed"])
    if "--json" in sys.argv:
        print(json.dumps(st, ensure_ascii=False))
        return
    print(json.dumps(st, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
