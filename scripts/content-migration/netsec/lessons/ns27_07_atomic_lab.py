"""Lab 27/07: testowanie detekcji na nagraniach prawdziwych technik (OTRF Security-Datasets), bez uruchamiania ataków.

Pobiera małe archiwa z przypiętego commitu repozytorium OTRF/Security-Datasets (zdarzenia Windows i Sysmon z labów autorów),
czyta JSON prosto z ZIP-ów i niczego z nich nie wykonuje. Trzy etapy: reguły początkowe, reguły uzupełnione po analizie luk
oraz ślepy test na nagraniach, których nie użyto przy pisaniu reguł.
Uruchom: python -I ns27_07_atomic_lab.py [--json] [--dane katalog]
"""
import json
import os
import re
import shutil
import sys
import tempfile
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
COMMIT = "d9d40ef123d2c87d5d3df28c96bcab4f0faccc87"
URL = f"https://raw.githubusercontent.com/OTRF/Security-Datasets/{COMMIT}/datasets/atomic/windows/"
# nagranie: (technika, krótki opis)
NAGRANIA = {
    "defense_evasion/host/cmd_bitsadmin_download_psh_script": ("T1197", "pobranie pliku przez bitsadmin"),
    "defense_evasion/host/cmd_mshta_vbscript_execute_psh": ("T1218.005", "mshta uruchamia VBScript"),
    "defense_evasion/host/empire_launcher_sct_regsvr32": ("T1218.010", "regsvr32 pobiera skrypt SCT"),
    "persistence/host/empire_persistence_registry_modification_run_keys_elevated_user": ("T1547.001", "wpis Run w rejestrze"),
    "persistence/host/empire_schtasks_creation_standard_user": ("T1053.005", "zadanie harmonogramu"),
    "discovery/host/empire_shell_net_localgroup_administrators": ("T1069.001", "lista lokalnych administratorów"),
    "credential_access/host/psh_lsass_memory_dump_comsvcs": ("T1003.001", "zrzut LSASS przez comsvcs.dll"),
    "credential_access/host/cmd_lsass_memory_dumpert_syscalls": ("T1003.001", "zrzut LSASS przez Dumpert"),
    "credential_access/host/empire_shell_reg_dump_sam": ("T1003.002", "reg save HKLM\\SAM"),
    "credential_access/host/cmd_sam_copy_esentutl": ("T1003.002", "kopia SAM przez esentutl"),
    "defense_evasion/host/cmd_netsh_fw_mod_open_ports": ("T1686", "otwarcie portu w zaporze"),
    "defense_evasion/host/cmd_disable_eventlog_service_startuptype_modification_via_registry": ("T1685.001", "wyłączenie usługi EventLog"),
}
SLEPE = {
    "defense_evasion/host/cmd_mshta_javascript_getobject_sct": ("T1218.005", "mshta z JavaScript i SCT"),
    "defense_evasion/host/psh_mshta_html_application_execution": ("T1218.005", "mshta z plikiem HTA"),
    "credential_access/host/rdp_interactive_taskmanager_lsass_dump": ("T1003.001", "zrzut LSASS z Menedżera zadań"),
    "credential_access/host/empire_mimikatz_logonpasswords": ("T1003.001", "Mimikatz logonpasswords"),
    "credential_access/host/empire_powerdump_sam_access": ("T1003.002", "PowerDump czyta SAM"),
    "defense_evasion/host/psh_disable_eventlog_service_startuptype_modification": ("T1685.001", "wyłączenie EventLog w PowerShell"),
}


def t(e, *pola):
    return " ".join(str(e.get(p) or "") for p in pola).lower()


def proces(e):
    return str(e.get("EventID")) in ("1", "4688")


def obraz(e):
    return t(e, "Image", "NewProcessName").strip()


def cmd(e):
    return t(e, "CommandLine")


def lsass_odczyt(e):
    if str(e.get("EventID")) != "10" or not t(e, "TargetImage").endswith("\\lsass.exe"):
        return False
    prawa = int(str(e.get("GrantedAccess") or "0x0"), 16)
    # 0x0010 = PROCESS_VM_READ; zwykłe pytania o status procesu nie mają tego prawa
    return bool(prawa & 0x10) and not t(e, "SourceImage").endswith(("\\wmiprvse.exe", "\\msmpeng.exe", "\\csrss.exe", "\\wininit.exe"))


def rejestr(e, wzor):
    return str(e.get("EventID")) == "13" and re.search(wzor, t(e, "TargetObject")) is not None


START = {
    "bitsadmin /transfer": ("T1197", lambda e: proces(e) and "bitsadmin" in cmd(e) and "/transfer" in cmd(e)),
    "mshta z vbscript:": ("T1218.005", lambda e: proces(e) and "mshta" in cmd(e) and "vbscript:" in cmd(e)),
    "PowerShell -enc": ("T1218.010", lambda e: proces(e) and "powershell" in cmd(e) and re.search(r"\s-e(nc|ncodedcommand)?\s", cmd(e)) is not None),
    "Run z powershell": ("T1547.001", lambda e: rejestr(e, r"\\currentversion\\run\\") and "powershell" in t(e, "Details")),
    "schtasks /create": ("T1053.005", lambda e: proces(e) and "schtasks" in cmd(e) and "/create" in cmd(e)),
    "net localgroup administrators": ("T1069.001", lambda e: proces(e) and re.search(r"\bnet1?(\.exe)?\"?\s+localgroup\s+administrators", cmd(e)) is not None),
    "mimikatz w poleceniu": ("T1003.001", lambda e: proces(e) and "mimikatz" in cmd(e)),
}
DODANE = {
    "odczyt pamięci LSASS": ("T1003.001", lsass_odczyt),
    "dostęp do gałęzi lub pliku SAM": ("T1003.002", lambda e: proces(e) and re.search(r"hklm\\sam\b|config[\\/]sam\b", cmd(e)) is not None),
    "nowa reguła zapory": ("T1686", lambda e: proces(e) and "netsh" in cmd(e) and "firewall" in cmd(e) and "add rule" in cmd(e)),
    "EventLog Start=4": ("T1685.001", lambda e: rejestr(e, r"\\services\\eventlog\\start$") and "0x00000004" in t(e, "Details")),
}


# Po ślepym teście: dwa pominięte warianty mshta łączy zachowanie, a nie tekst polecenia
ITERACJA = {"mshta uruchamia program": ("T1218.005", lambda e: proces(e) and t(e, "ParentImage", "ParentProcessName").strip().endswith("\\mshta.exe"))}


def wczytaj(kat, nazwa):
    p = os.path.join(kat, os.path.basename(nazwa) + ".zip")
    if not os.path.exists(p):
        with urllib.request.urlopen(URL + nazwa + ".zip", timeout=120) as r, open(p, "wb") as f:
            f.write(r.read(5 << 20))
    ev = []
    with zipfile.ZipFile(p) as z:
        for i in z.infolist():
            if i.filename.endswith(".json") and "__MACOSX" not in i.filename:
                if i.file_size > 200 << 20:
                    raise RuntimeError("za duży wpis")
                ev += [json.loads(x) for x in z.read(i).decode("utf-8", "replace").splitlines() if x.strip()]
    return ev


def ocen(zbior, reguly):
    w, obce = [], {r: 0 for r in reguly}
    for n, (tech, opis, ev) in zbior.items():
        traf = {r: sum(1 for e in ev if f(e)) for r, (_, f) in reguly.items()}
        wlasne = [r for r, (tr, _) in reguly.items() if traf[r] and tr == tech]
        inne = [r for r, (tr, _) in reguly.items() if traf[r] and tr != tech]
        for r in inne:
            obce[r] += traf[r]
        w.append({"technika": tech, "opis": opis, "zdarzen": len(ev), "wykryte_przez": wlasne, "inne_trafienia": inne})
    return {"wyniki": w, "wykryte": sum(bool(x["wykryte_przez"]) for x in w), "razem": len(w), "trafienia_poza_technika": {k: v for k, v in obce.items() if v}}


def main():
    wl = sys.argv[sys.argv.index("--dane") + 1] if "--dane" in sys.argv else None
    kat = wl or tempfile.mkdtemp(prefix="ns2707_", dir=os.environ.get("LAB_TMP"))
    try:
        A = {n: (*v, wczytaj(kat, n)) for n, v in NAGRANIA.items()}
        S = {n: (*v, wczytaj(kat, n)) for n, v in SLEPE.items()}
    finally:
        if not wl:
            shutil.rmtree(kat, ignore_errors=True)
    wszystkie = {**START, **DODANE}
    it = {**START, **DODANE, **ITERACJA}
    lsass = [e for _, _, ev in A.values() for e in ev if str(e.get("EventID")) == "10" and t(e, "TargetImage").endswith("\\lsass.exe")]
    # błąd progu: ta sama technika zliczona przez 4688 i Sysmon 1 daje dwa zdarzenia na jeden proces
    wynik = {"commit": COMMIT[:12], "zdarzen": sum(len(v[2]) for v in A.values()), "zdarzen_slepe": sum(len(v[2]) for v in S.values()),
             "start": ocen(A, START), "po": ocen(A, wszystkie), "slepe": ocen(S, wszystkie), "iteracja": {"pisane": ocen(A, it)["wykryte"], "slepe": ocen(S, it)["wykryte"],
                                                                       "mshta": [bool(sum(ITERACJA["mshta uruchamia program"][1](e) for e in ev)) for z in (A, S) for tech, _, ev in z.values() if tech == "T1218.005"]},
             "lsass_wszystkie": len(lsass), "lsass_odczyt": sum(map(lsass_odczyt, lsass)), "lsass_zrodla": sorted({t(e, "SourceImage").split("\\")[-1] for e in lsass if lsass_odczyt(e)}),
             "regul_start": len(START), "regul_dodanych": len(DODANE)}
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik.items():
        if isinstance(v, dict) and "wyniki" in v:
            print("==", k, v["wykryte"], "/", v["razem"], "poza techniką:", v["trafienia_poza_technika"])
            for x in v["wyniki"]:
                print("  ", x)
        else:
            print(k, v)


if __name__ == "__main__":
    main()
