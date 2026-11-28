"""Lab 10/08: AWS VPC — podsieci, tablice tras, IGW, NAT Gateway i gateway endpoint w lokalnym symulatorze
(scenariusz ns10_08_vpc_lab.sh na prawdziwym jądrze) + kalkulator adresów zarezerwowanych w podsieciach AWS.

Symulator: podsieć publiczna 10.0.1.0/24 (rt-public: 0.0.0.0/0 → IGW), prywatna 10.0.11.0/24 (rt-private: 0.0.0.0/0 →
NAT GW, prefiks „S3” → endpoint), IGW z mapowaniem 1:1 EIP i odrzucaniem ruchu bez publicznego IP, NAT GW z EIP.
Testy: wyjście z obu podsieci (jaki adres widzi Internet), ruch przychodzący, endpoint, błędne tablice tras.
Uruchom: python -I ns10_08_vpc_lab.py [--json]   (wymaga Dockera)
"""
import base64
import ipaddress
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402


def aws_subnet(cidr):
    n = ipaddress.ip_network(cidr)
    h = list(n)
    reserved = {"sieć": str(h[0]), "router VPC": str(h[1]), "DNS (Route 53 Resolver)": str(h[2]), "zarezerwowany": str(h[3]), "rozgłoszeniowy": str(h[-1])}
    return dict(cidr=cidr, total=n.num_addresses, usable=n.num_addresses - 5, first=str(h[4]), last=str(h[-2]), reserved=reserved)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns10_08_vpc_lab.sh", timeout=300)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace").strip() for k, v in raw.items()}
    out = {k: r[k] for k in ("pub_out", "priv_out", "in_pub", "in_nat", "in_priv", "priv_s3", "pub_s3", "pub_priv", "bad_igw", "no_route", "restored")}
    out["rules"] = r["rules"].splitlines()
    out["rt_public"] = r["rt_public"].splitlines()
    out["rt_private"] = [l.replace(" linkdown", "") for l in r["rt_private"].splitlines()]
    out["get_priv"] = r["get_priv"].splitlines()[0]
    out["get_priv_s3"] = r["get_priv_s3"].splitlines()[0]
    out["bad_igw_counter"] = r["bad_igw_counter"].strip()
    out["subnets"] = [aws_subnet(c) for c in ("10.0.1.0/24", "10.0.11.0/24", "10.0.100.0/28", "10.0.0.0/16")]
    assert out["pub_out"] == "inet widzi 198.51.100.10" and out["priv_out"] == "inet widzi 198.51.100.20"
    assert out["in_pub"].startswith("pub-a widzi") and out["in_nat"].startswith("FAIL") and out["in_priv"].startswith("FAIL")
    assert out["priv_s3"] == "s3 widzi 10.0.11.10" and out["pub_priv"] == "priv-a widzi 10.0.1.10"
    assert out["bad_igw"].startswith("FAIL") and "packets 0 " not in out["bad_igw_counter"] and out["no_route"].startswith("FAIL") and out["restored"] == out["priv_out"]
    assert out["subnets"][0]["usable"] == 251 and out["subnets"][2]["usable"] == 11
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
