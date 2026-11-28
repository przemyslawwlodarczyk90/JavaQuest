"""Lab 10/11: diagnoza aplikacji na EC2 — symulator na prawdziwym jądrze (scenariusz ns10_11_ec2_lab.sh).

Pięć nałożonych przyczyn braku dostępu do aplikacji (rekord DNS ze starym EIP, brak trasy do IGW, SG bez portu,
zapora systemu, bind 127.0.0.1) usuwanych po kolei z dowodem po każdym kroku, oraz IMDSv2: 401 bez tokenu,
token PUT, odczyt metadanych i roli, hop limit = TTL odpowiedzi (1: kontener za mostem instancji nie dostaje
odpowiedzi — TTL exceeded przy przekazaniu; 2: działa).
Uruchom: python -I ns10_11_ec2_lab.py [--json]   (wymaga Dockera)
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
    raw = run_scenario("ns10_11_ec2_lab.sh", timeout=300)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace").strip() for k, v in raw.items()}
    clean = lambda s: [re.sub(r"\s+", " ", l.strip()) for l in s.splitlines() if l.strip()]
    out = dict(steps=[r[f"step{i}"] for i in range(6)], ev1=r["ev1"], ev2=clean(r["ev2"]), ev3=clean(r["ev3"]), ev4=clean(r["ev4"]),
               ev5=clean(r["ev5"]), ev5_fixed=clean(r["ev5_fixed"]), imds_v1=r["imds_v1"].strip(), imds_token_len=int(r["imds_token_len"]),
               imds_v2=r["imds_v2"].strip(), imds_role=r["imds_role"], imds_ctr=r["imds_ctr"].strip(), imds_ctr_hop2=r["imds_ctr_hop2"].strip(),
               ttl=clean(r["imds_ctr_ttl"]))
    hdr = re.search(r"IpInHdrErrors\s+(\d+)", r["imds_ctr_ttl"])
    out["ip_in_hdr_errors"] = int(hdr.group(1)) if hdr else 0
    st = out["steps"]
    assert "FAIL" in st[0] and "FAIL" in st[1] and "FAIL" in st[2] and "FAIL" in st[3] and "Refused" in st[4] and "200 OK" in st[5]
    assert "unreachable" in " ".join(out["ev2"]) and any("drop" in l for l in out["ev3"]) and "127.0.0.1:8080" in out["ev5"][0] and "0.0.0.0:8080" in out["ev5_fixed"][0]
    assert "401" in out["imds_v1"] and out["imds_token_len"] > 20 and "[200]" in out["imds_v2"] and out["imds_role"] == "shop-web-role"
    assert "rc=28" in out["imds_ctr"] and "[200]" in out["imds_ctr_hop2"] and out["ip_in_hdr_errors"] > 0 and any("ttl 1" in l for l in out["ttl"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
