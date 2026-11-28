"""Lab 09/05: openssl i curl jako narzędzia diagnostyczne — kontener netsec-ns09:2, scenariusz ns09_05_openssl_curl_lab.sh.

PKI root → intermediate → liść (api.atlas.test), liść wygasły, samopodpisany, serwer bez łańcucha, serwer tylko TLS 1.3;
netem 40 ms. openssl s_client (kody weryfikacji 0/62/10/18/21, alert 70 dla -tls1_2, ALPN), x509 -text, verify;
curl -w z czasami etapów, -v, -k, --cacert, --resolve, -I; nc i curl dla portu otwartego, zamkniętego, REJECT i DROP.
Uruchom: python -I ns09_05_openssl_curl_lab.py [--json]   (wymaga Dockera)
"""
import base64
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import run_scenario  # noqa: E402


def code(t):
    m = re.search(r"Verify return code: (\d+) \(([^)]+)\)", t)
    return (int(m.group(1)), m.group(2)) if m else None


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raw = run_scenario("ns09_05_openssl_curl_lab.sh", timeout=240)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace") for k, v in raw.items()}
    w = dict(re.findall(r"(\w+)=([\d.]+)", r["curl_w"]))
    wp = dict(re.findall(r"(\w+)=([\d.]+)", r["curl_w_plain"]))
    ms = lambda d: {k: round(float(v) * 1000, 1) for k, v in d.items() if k in ("dns", "tcp", "tls", "ttfb", "total")}
    ok = r["sc_ok"]
    chain = re.findall(r"^ (\d) s:(.+)$", ok, re.M)
    group = re.search(r"Negotiated TLS1.3 group: (\S+)", ok)
    cipher = re.search(r"New, (\S+), Cipher is (\S+)", ok)
    alert = re.search(r"alert (.+?):.*SSL alert number (\d+)", r["sc_tls12"])
    rc = lambda s: int(re.search(r"rc=(\d+)", s).group(1))
    out = dict(
        ok=dict(code=code(ok), chain=[f"{d}: {s}" for d, s in chain], group=group.group(1) if group else None, proto=cipher.group(1), cipher=cipher.group(2),
                peer=re.search(r"Verified peername: (\S+)", ok).group(1), read=re.search(r"has read (\d+) bytes and written (\d+)", ok).groups()),
        wrongname=code(r["sc_wrongname"]), expired=code(r["sc_expired"]), selfsigned=code(r["sc_self"]), nochain=code(r["sc_nochain"]),
        tls12=dict(alert=alert.group(1), number=int(alert.group(2))), alpn=re.search(r"ALPN protocol: (\S+)", r["sc_alpn"]).group(1),
        x509=[l.strip() for l in r["x509"].splitlines() if l.strip()], verify_ok=r["verify_ok"].strip(), verify_noint=r["verify_noint"].strip().splitlines()[-1],
        verify_old=r["verify_old"].strip().splitlines()[-1], curl_w=ms(w), curl_w_plain=ms(wp), curl_w_raw=r["curl_w"],
        curl_v=[l for l in r["curl_v"].splitlines() if l.strip()],
        curl_expired=r["curl_expired"].strip(), curl_k=r["curl_k"].strip(), curl_nochain=r["curl_nochain"].strip(), curl_I=r["curl_I"].strip().splitlines()[0],
        nc_open=r["nc_open"].strip(), nc_drop=r["nc_drop"].strip().splitlines()[0], nc_drop_s=int(r["nc_drop_s"]),
        curl_closed=r["curl_closed"].strip(), curl_reject=r["curl_reject"].strip(), curl_drop=r["curl_drop"].strip())
    assert out["ok"]["code"] == (0, "ok") and len(chain) == 2 and out["wrongname"][0] == 62 and out["expired"][0] == 10
    assert out["selfsigned"][0] == 18 and out["nochain"][0] == 21 and out["tls12"]["number"] == 70 and out["alpn"] == "http/1.1"
    assert out["verify_ok"].endswith("OK") and "error 20" in out["verify_noint"] and "error 10" in out["verify_old"]
    assert out["curl_w"]["tcp"] >= 39 and out["curl_w"]["tls"] > out["curl_w"]["tcp"] and out["curl_w_plain"]["tls"] == 0
    assert rc(out["curl_expired"]) == 60 and rc(out["curl_k"]) == 0 and rc(out["curl_nochain"]) == 60
    assert "open" in out["nc_open"] and "timed out" in out["nc_drop"] and out["nc_drop_s"] >= 3
    assert rc(out["curl_closed"]) == 7 and rc(out["curl_reject"]) == 7 and rc(out["curl_drop"]) == 28
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
