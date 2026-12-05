"""Lab 19/02: logi Linuksa — przesyłanie do centralnego kolektora (rsyslog + TLS) i wykrycie ataku na SSH.

Kontener debian:12 (hostname srv-app01): lokalny rsyslog zapisuje auth.log i przekazuje auth/authpriv oraz
wszystko od warning wzwyż przez TLS (gtls, wzajemne x509/name, kolejka dyskowa) do drugiej instancji rsyslogd —
kolektora SIEM na 127.0.0.1:6514. sshd przyjmuje logowania z różnych adresów 127.0.0.0/8: legalny użytkownik,
atak słownikowy (127.0.0.66), password spray z sukcesem (127.0.0.77) i próba sudo bez uprawnień. Potem lokalny
auth.log zostaje wyczyszczony — kolektor nadal ma dowody. analyze.py wykrywa ataki w danych kolektora, tcpdump
potwierdza, że w ruchu do SIEM nie ma tekstu jawnego. Lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns19_02_logs_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns19_02_logs_lab").replace("\\", "/")
IMG = "debian:12"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--hostname", "srv-app01", "--cap-add", "NET_ADMIN",
                            "-v", f"{LAB}:/lab:ro", IMG, "bash", "-s"], input=script, capture_output=True, timeout=1800)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            kv[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "ANALYSIS" not in kv or not kv["ANALYSIS"].strip().startswith("{"):
        print(r.stdout.decode("utf-8", "replace")[-3000:], r.stderr.decode("utf-8", "replace")[-3000:], kv.get("ANALYSIS"))
        sys.exit(1)
    an = json.loads(kv["ANALYSIS"])
    out = {k.lower(): v.strip() for k, v in kv.items() if k != "ANALYSIS"}
    out["analysis"] = an
    rules = [a["regula"] for a in an["alerts"]]
    # kontrole
    assert "ssh_dictionary" in rules and "ssh_spray" in rules, rules
    assert any(a["regula"] == "ssh_success_after_failures" and a.get("konto") == "bob" for a in an["alerts"]), an["alerts"]
    assert "sudo_not_in_sudoers" in rules, rules
    assert not any(a.get("ip") == "127.0.0.10" for a in an["alerts"]), "legalny użytkownik nie może dać alertu"
    assert out["local_after_wipe"] == "0" and an["ssh_messages"].get("Failed password", 0) >= 30, (out["local_after_wipe"], an["ssh_messages"])
    assert out["pcap_plaintext"] == "0" and int(out["pcap_packets"]) > 10, (out["pcap_plaintext"], out["pcap_packets"])
    assert "auth.notice" in out["remote_test"] and "daemon.err" in out["remote_test"] and "user.info" not in out["remote_test"], out["remote_test"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
