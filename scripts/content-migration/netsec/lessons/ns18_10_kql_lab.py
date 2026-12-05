"""Lab 18/10: KQL w praktyce — detekcje SC-200 na emulatorze Kusto (Defender XDR / Microsoft Sentinel).

Uruchamia emulator Kusto (mcr.microsoft.com/azuredataexplorer/kustainer-linux) w kontenerze, ładuje wygenerowany
zbiór ~2600 zdarzeń bezpieczeństwa (schemat zbliżony do tabeli SecurityEvent) z wplecionymi atakami z rozdziału
(Kerberoasting, password spray, brute force + blokada, ruch boczny RDP/PsExec, trwałość, java→powershell), a potem
wykonuje zestaw zapytań KQL (queries.json) przez REST i zwraca liczbę wykryć każdego. Lab usuwa kontener i obraz,
jeśli go pobrał. Uruchom: python -I ns18_10_kql_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns18_10_kql_lab")
IMG = "mcr.microsoft.com/azuredataexplorer/kustainer-linux:latest"
NAME = "ns18_10_kql"
DB = "NetDefaultDB"
PORT = "18080"  # 8080 bywa zajęty przez inne aplikacje
URL = "http://127.0.0.1:" + PORT + "/v1"


def rest(path, csl):
    body = json.dumps({"db": DB, "csl": csl}).encode()
    req = urllib.request.Request(URL + path, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode("utf-8"))


def rows_of(resp):
    tbl = resp.get("Tables", [{}])[0]
    return tbl.get("Rows", [])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    subprocess.run(["docker", "rm", "-f", NAME], capture_output=True)
    run = subprocess.run(["docker", "run", "-d", "--name", NAME, "-e", "ACCEPT_EULA=Y", "-p", "127.0.0.1:" + PORT + ":8080",
                          IMG], capture_output=True, text=True)
    if run.returncode != 0:
        subprocess.run(["docker", "rm", "-f", NAME], capture_output=True)
        sys.exit("docker run nie powiódł się: " + run.stderr.strip())
    try:
        # czekaj na REST
        ready = False
        for _ in range(120):
            try:
                rest("/rest/mgmt", ".show version")
                ready = True
                break
            except Exception:
                time.sleep(3)
        if not ready:
            print("emulator Kusto nie wystartował")
            sys.exit(1)
        # tabela
        rest("/rest/mgmt", ".create table SecurityEvent (TimeGenerated:datetime, Computer:string, EventID:int, "
             "Account:string, IpAddress:string, LogonType:int, Status:string, TicketEncryptionType:string, "
             "ServiceName:string, NewProcessName:string, ParentProcessName:string, ImagePath:string)")
        # dane (JSONL → multijson inline)
        data = subprocess.run([sys.executable, "-I", os.path.join(LAB, "gen_events.py")],
                              capture_output=True, text=True, encoding="utf-8").stdout.strip()
        events = data.count("\n") + 1
        lines = data.splitlines()
        for i in range(0, len(lines), 250):
            chunk = "[" + ",".join(lines[i:i + 250]) + "]"
            rest("/rest/mgmt", ".set-or-append SecurityEvent <| print x=dynamic(" + chunk + ") | mv-expand e=x "
                 "| project TimeGenerated=todatetime(e.TimeGenerated), Computer=tostring(e.Computer), EventID=toint(e.EventID), "
                 "Account=tostring(e.Account), IpAddress=tostring(e.IpAddress), LogonType=toint(e.LogonType), "
                 "Status=tostring(e.Status), TicketEncryptionType=tostring(e.TicketEncryptionType), "
                 "ServiceName=tostring(e.ServiceName), NewProcessName=tostring(e.NewProcessName), "
                 "ParentProcessName=tostring(e.ParentProcessName), ImagePath=tostring(e.ImagePath)")
        total = rows_of(rest("/rest/query", "SecurityEvent | count"))[0][0]
        queries = json.loads(open(os.path.join(LAB, "queries.json"), encoding="utf-8").read())
        results = {}
        for name, q in queries.items():
            rws = rows_of(rest("/rest/query", q["kql"]))
            results[name] = {"opis": q["opis"], "kql": q["kql"], "wyniki": len(rws),
                             "wiersze": rws[:6]}
        out = {"events_ingested": total, "events_generated": events, "queries": results}
    finally:
        subprocess.run(["docker", "rm", "-f", NAME], capture_output=True)
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    # kontrole: ataki wykryte, baseline duży
    assert out["events_ingested"] > 2000, out["events_ingested"]
    q = out["queries"]
    assert q["kerberoasting"]["wyniki"] >= 1, q["kerberoasting"]
    assert q["password_spray"]["wyniki"] >= 1, q["password_spray"]
    assert q["psexec"]["wyniki"] >= 1, q["psexec"]
    assert q["java_spawns_powershell"]["wyniki"] >= 1, q["java_spawns_powershell"]
    for k in ("brute_force_lockout", "rdp_lateral", "persist_service_temp", "scheduled_task", "attacker_ip_timeline"):
        assert q[k]["wyniki"] >= 1, (k, q[k])
    assert q["baseline_noise"]["wyniki"] >= 1, q["baseline_noise"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
