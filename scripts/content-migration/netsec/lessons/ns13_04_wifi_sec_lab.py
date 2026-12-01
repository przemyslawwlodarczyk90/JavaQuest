"""Defense Lab 13/04: zabezpieczenia Wi-Fi — WPA2-PSK kontra 802.1X/EAP.

Część 1 (bez Dockera): PSK w WPA2-Personal = PBKDF2-HMAC-SHA1(hasło, SSID, 4096, 32 B) — weryfikacja wektorem
z IEEE 802.11i (Annex H.4), pomiar kosztu jednego wyprowadzenia na tym CPU i rozmiar przestrzeni haseł. Pokazuje,
dlaczego przechwycony 4-way handshake WPA2 pozwala zgadywać hasło offline, a SAE (WPA3) nie.
Część 2 (Docker, obraz debian:12): FreeRADIUS 3.2 + eapol_test (suplikant 802.1X) — EAP-TLS i PEAP-MSCHAPv2,
dowody w logach serwera i klienta (scenariusz ns13_04_radius_scenario.sh).
Lab usuwa po sobie kontener i obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns13_04_wifi_sec_lab.py [--json] [--keep-image]
"""
import base64
import hashlib
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"


def psk(passphrase, ssid):
    return hashlib.pbkdf2_hmac("sha1", passphrase.encode(), ssid.encode(), 4096, 32).hex()


def psk_part():
    vec = psk("password", "IEEE")
    assert vec == "f42c6fc52df0ebef9ebb4b90b38a5f902e83fe1b135a70e23aed762e9710a12e"   # IEEE 802.11i H.4
    n, t0 = 200, time.perf_counter()
    for i in range(n):
        psk(f"guess{i:06d}", "LabCorp")
    per_s = n / (time.perf_counter() - t0)
    spaces = {"8 małych liter": 26 ** 8, "10 znaków [a-zA-Z0-9]": 62 ** 10, "4 słowa z listy 7776": 7776 ** 4, "6 słów z listy 7776": 7776 ** 6}
    year = 365.25 * 86400
    return dict(vector=vec, same_pass_other_ssid=psk("password", "IEEE2"), per_s=round(per_s), iterations=4096,
                spaces={k: dict(size=str(v), years_1core=f"{v / per_s / year:.3g}") for k, v in spaces.items()})


def radius_part():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns13_04_radius_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", IMG, "sh", "-s"], input=body, capture_output=True, timeout=600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if not out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-1500:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    res = dict(psk=psk_part(), radius=radius_part())
    R = res["radius"]
    expect = dict(tls_ok="SUCCESS", tls_rogue="FAILURE", tls_expired="FAILURE", client_wrong_ca="FAILURE",
                  client_wrong_domain="FAILURE", peap_ok="SUCCESS", peap_bad="FAILURE")
    for k, v in expect.items():
        assert R[k + "_RESULT"] == v, (k, R[k + "_RESULT"])
    assert "Login OK" in R["tls_ok_SERVER"] and "error 20" in R["tls_rogue_SERVER"] and "certificate has expired" in R["tls_expired_SERVER"]
    assert "unknown CA" in R["client_wrong_ca_SERVER"] and "Domain mismatch" in R["client_wrong_domain_CLIENT"]
    assert "MS-CHAP2-Response is incorrect" in R["peap_bad_SERVER"] and "anonymous@lab.test" in R["peap_ok_SERVER"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print("PSK:", json.dumps(res["psk"], ensure_ascii=False))
    for k in expect:
        print(f"{k:<22} {R[k + '_RESULT']:<8} {R[k + '_SERVER'].splitlines()[-1] if R[k + '_SERVER'] else ''}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
