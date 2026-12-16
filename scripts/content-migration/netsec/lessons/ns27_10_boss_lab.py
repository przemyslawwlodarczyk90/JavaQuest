"""Lab 27/10 (Boss): sprint pokrycia ruchu bocznego — sześć detekcji Sigma, testy na nagraniach OTRF i raport przed/po.

Nagrania pochodzą z przypiętego commitu OTRF/Security-Datasets; lab tylko czyta JSON z ZIP-ów i niczego z nich nie uruchamia.
Zbiory: „pisanie” (jedno nagranie na regułę), „odłożone” (po wersji v1), „końcowe” (po poprawkach v2), negatywy i tło innych taktyk.
Koszt: syntetyczny miesiąc legalnych działań administracyjnych (ziarno 2710). Silnik: SQLite przez pySigma; ES|QL tylko konwertujemy.
Uruchom (po source env.sh): python ns27_10_boss_lab.py [--json] [--dane katalog] [--pakiety katalog]
"""
import json
import os
import random
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import urllib.request
import zipfile
from datetime import datetime, timedelta
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
COMMIT = "d9d40ef123d2c87d5d3df28c96bcab4f0faccc87"
URL = f"https://raw.githubusercontent.com/OTRF/Security-Datasets/{COMMIT}/datasets/atomic/windows/"
PAKIETY = ["pysigma==2.5.0", "pysigma-backend-sqlite==2.3.0", "pysigma-backend-elasticsearch==2.2.1"]
KAT = Path(__file__).with_suffix("")
LM, CA = "lateral_movement/host/", "credential_access/host/"
PISANIE = {
    LM + "empire_psexec_dcerpc_tcp_svcctl": ("usługa z PowerShell", ["T1021.002"]),
    LM + "covenant_copy_smb_CreateRequest": ("program skopiowany przez C$", ["T1570"]),
    LM + "empire_psremoting_stager": ("PowerShell w sesji WinRM", ["T1021.006"]),
    LM + "empire_wmi_dcerpc_wmi_IWbemServices_ExecMethod": ("PowerShell przez WMI", ["T1047"]),
    LM + "covenant_dcom_executeexcel4macro_allowed": ("makro Excel przez DCOM", ["T1021.003"]),
    CA + "empire_over_pth_patch_lsass": ("pass the hash, nowa sesja", ["T1550.002"]),
}
ODLOZONE = {
    CA + "cmd_psexec_lsa_secrets_dump": ("zwykły PsExec", ["T1021.002"]),
    LM + "empire_smbexec_dcerpc_smb_svcctl": ("smbexec, usługa z cmd", ["T1021.002"]),
    LM + "covenant_sharpsc_create_dcerpc_smb_svcctl": ("usługa z własnym programem", ["T1021.002"]),
    LM + "empire_shell_dcerpc_smb_service_dll_hijack": ("podmieniona DLL usługi", ["T1570"]),
    LM + "empire_msbuild_dcerpc_wmi_smb": ("plik XML i MSBuild", ["T1570", "T1047"]),
    LM + "covenant_psremoting_command": ("polecenie w sesji WinRM", ["T1021.006"]),
    LM + "covenant_psremoting_grunt": ("agent w sesji WinRM", ["T1021.006"]),
    LM + "covenant_com_wsman_automation": ("WinRM przez WSMan COM", ["T1021.006", "T1047"]),
    LM + "covenant_sharpwmi_create_dcerpc_wmi": ("własny program przez WMI", ["T1047"]),
    LM + "covenant_dcom_registerxll": ("dodatek XLL przez DCOM", ["T1021.003"]),
    LM + "empire_dcom_shellwindows_stager": ("ShellWindows przez DCOM", ["T1021.003"]),
    CA + "empire_shell_rubeus_asktgt_createnetonly": ("bilet w nowej sesji", ["T1550.002"]),
    CA + "empire_shell_rubeus_asktgt_ptt": ("bilet w bieżącej sesji", ["T1550.003"]),
    LM + "mimikatz_CVE-2020-1472_Unauthenticated_NetrServerAuthenticate2": ("Zerologon na kontroler", ["T1210"]),
}
KONCOWE = {
    LM + "covenant_wmi_wbemcomn_dll_hijack": ("DLL ładowana przez WMI", ["T1570", "T1047"]),
    LM + "covenant_dcom_iertutil_dll_hijack": ("DLL ładowana przez DCOM", ["T1570", "T1021.003"]),
    LM + "covenant_wmi_remote_event_subscription_ActiveScriptEventConsumers": ("zdalna subskrypcja WMI", ["T1047"]),
}
NEGATYWY = [LM + x for x in ("covenant_sc_query_dcerpc_smb_svcctl", "covenant_sharpsc_query_dcerpc_smb_svcctl", "covenant_sharpsc_start_dcerpc_smb_svcctl", "covenant_sharpsc_stop_dcerpc_smb_svcctl", "covenant_dcom_executeexcel4macro_blocked")]
TLO = ["discovery/host/empire_shell_net_localgroup_administrators", "discovery/host/empire_shell_net_local_users", "discovery/host/cmd_seatbelt_group_user",
       "persistence/host/empire_persistence_registry_modification_run_keys_elevated_user", "persistence/host/empire_schtasks_creation_standard_user",
       CA + "empire_shell_reg_dump_sam", CA + "cmd_sam_copy_esentutl", "defense_evasion/host/cmd_mshta_vbscript_execute_psh", "defense_evasion/host/cmd_netsh_fw_mod_open_ports", "execution/host/empire_launcher_vbs"]
KOL = ["timestamp", "EventID", "Hostname", "User", "ParentImage", "Image", "CommandLine", "ServiceName", "ImagePath", "ShareName", "RelativeTargetName", "AccessMask", "SubjectUserName", "IpAddress", "LogonType", "LogonProcessName"]
NOWE = ("01", "02", "03", "04", "05", "06")
WSPOLNE = {"11", "12"}                                     # elementy korelacji, same nie tworzą alertu


def wczytaj(kat, nazwa):
    p = os.path.join(kat, os.path.basename(nazwa) + ".zip")
    if not os.path.exists(p):
        with urllib.request.urlopen(URL + nazwa + ".zip", timeout=180) as r, open(p, "wb") as f:
            f.write(r.read(8 << 20))
    ev = []
    with zipfile.ZipFile(p) as z:
        for i in z.infolist():
            if i.filename.endswith(".json") and "__MACOSX" not in i.filename:
                if i.file_size > 300 << 20:
                    raise RuntimeError("za duży wpis")
                ev += [json.loads(x) for x in z.read(i).decode("utf-8", "replace").splitlines() if x.strip()]
    for e in ev:
        e["timestamp"] = str(e.get("EventTime") or e.get("TimeCreated") or "")[:19]
        for k in ("EventID", "LogonType"):
            e[k] = int(e[k]) if str(e.get(k) or "").isdigit() else None
    return ev


def miesiac():
    """30 dni legalnych działań podobnych do ruchu bocznego; trzy zdarzenia to nadużycie wyjątku."""
    R, w = random.Random(2710), []

    def d(s, i, h, **k):
        w.append({"timestamp": (datetime(2026, 11, 16) + timedelta(seconds=s)).strftime("%Y-%m-%d %H:%M:%S"), "EventID": i, "Hostname": h, **k})

    def t():
        return R.randint(0, 30 * 86400 - 120)
    wm, sv = r"C:\Windows\System32\wbem\WmiPrvSE.exe", r"C:\Windows\System32\svchost.exe"
    for _ in range(120):                                  # dystrybucja: zapis pliku, połączenie svcctl i usługa
        s, h = t(), f"LAP-{R.randint(1, 60):02d}"
        dep = {"SubjectUserName": "svc-deploy", "IpAddress": "10.0.5.10"}
        d(s, 5145, h, ShareName=r"\\*\ADMIN$", RelativeTargetName=r"Wdrozenia\runner.exe", AccessMask="0x2", **dep)
        d(s + 3, 5145, h, ShareName=r"\\*\IPC$", RelativeTargetName="svcctl", AccessMask="0x12019f", **dep)
        d(s + 4, 7045, h, ServiceName="Runner", ImagePath=r"%SystemRoot%\Wdrozenia\runner.exe")
    for _ in range(40):                                   # lokalne instalatory
        d(t(), 7045, f"LAP-{R.randint(1, 60):02d}", ServiceName="AgentProducenta", ImagePath=r"C:\Program Files\Producent\agent.exe")
    for _ in range(600):                                  # narzędzie konfiguracji przez WinRM
        s, h = t(), f"SRV-{R.randint(1, 20):02d}"
        d(s, 1, h, User=r"LAB\svc-konfig", ParentImage=sv, Image=r"C:\Windows\System32\wsmprovhost.exe", CommandLine="wsmprovhost.exe -Embedding")
        d(s + 1, 1, h, User=r"LAB\svc-konfig", ParentImage=r"C:\Windows\System32\wsmprovhost.exe", Image=r"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe", CommandLine=r"powershell.exe -File C:\konfig\zastosuj.ps1")
    for _ in range(14):                                   # zdalna pomoc na laptopach
        d(t(), 1, f"LAP-{R.randint(1, 60):02d}", User=r"LAB\adm.ola", ParentImage=sv, Image=r"C:\Windows\System32\wsmprovhost.exe", CommandLine="wsmprovhost.exe -Embedding")
    for _ in range(1800):                                 # inwentaryzacja przez WMI
        d(t(), 1, f"LAP-{R.randint(1, 60):02d}", User=r"NT AUTHORITY\SYSTEM", ParentImage=wm, Image=r"C:\Program Files\Inwentarz\skan.exe", CommandLine="skan.exe /cicho")
    for _ in range(9):                                    # skrypty administratora przez WMI
        d(t(), 1, f"SRV-{R.randint(1, 20):02d}", User=r"LAB\adm.jan", ParentImage=wm, Image=r"C:\Windows\System32\cmd.exe", CommandLine="cmd.exe /c ipconfig /all")
    xl = r'"C:\Program Files\Microsoft Office\Root\Office16\EXCEL.EXE" /automation -Embedding'
    for k in range(44):
        d(t(), 1, "FIN-07", User=r"LAB\svc-raport", ParentImage=sv, Image=r"C:\Program Files\Microsoft Office\Root\Office16\EXCEL.EXE", CommandLine=xl)
    for k in range(6):
        d(t(), 1, f"LAP-{R.randint(1, 60):02d}", User=r"LAB\u12", ParentImage=sv, Image=r"C:\Program Files\Microsoft Office\Root\Office16\EXCEL.EXE", CommandLine=xl)
    for _ in range(11):                                   # runas /netonly
        d(t(), 4624, "ADM-01", LogonType=9, LogonProcessName="seclogo", IpAddress="::1")
    # nadużycia wyjątków: konto się zgadza, reszta nie
    d(900000, 5145, "LAP-09", ShareName=r"\\*\ADMIN$", RelativeTargetName="pomoc.exe", AccessMask="0x2", SubjectUserName="svc-deploy", IpAddress="10.0.7.44", naduzycie="02")
    d(950000, 1, "SRV-03", User=r"LAB\svc-konfig", ParentImage=r"C:\Windows\System32\wsmprovhost.exe", Image=r"C:\Windows\System32\whoami.exe", CommandLine="whoami /all", naduzycie="03")
    d(990000, 1, "LAP-11", User=r"LAB\svc-raport", ParentImage=sv, Image=r"C:\Program Files\Microsoft Office\Root\Office16\EXCEL.EXE", CommandLine=xl, naduzycie="05")
    return w


class Silnik:
    def __init__(self):
        from sigma.backends.elasticsearch import ESQLBackend
        from sigma.backends.sqlite import sqliteBackend
        from sigma.collection import SigmaCollection
        from sigma.correlations import SigmaCorrelationRule
        from sigma.processing.conditions import LogsourceCondition
        from sigma.processing.pipeline import ProcessingItem, ProcessingPipeline
        from sigma.processing.transformations import AddConditionTransformation
        # kategoria process_creation oznacza w tych danych zdarzenie Sysmon 1
        self.pot = lambda: ProcessingPipeline(items=[ProcessingItem(AddConditionTransformation({"EventID": 1}), rule_conditions=[LogsourceCondition(category="process_creation")])])
        self.S, self.E, self.C, self.K = sqliteBackend, ESQLBackend, SigmaCollection, SigmaCorrelationRule

    def lint(self, tekst):
        bl, zb = [], self.C.from_yaml(tekst)
        for r in zb.rules:
            if isinstance(r, self.K):
                continue
            c = r.custom_attributes.get("custom", {})
            if not r.author or not c.get("runbook") or not c.get("przeglad"):
                bl.append(f"{r.id}: brak właściciela, runbooka lub przeglądu")
            if not any(re.fullmatch(r"t\d{4}(\.\d{3})?", t.name) for t in r.tags):
                bl.append(f"{r.id}: brak techniki")
        return bl

    def reguly(self, *teksty):
        w = {}
        for tekst in teksty:
            b, c = self.S(self.pot()), self.C.from_yaml(tekst)
            for r in c.rules:
                (b.convert_correlation_rule if isinstance(r, self.K) else b.convert_rule)(r)
            for r in c.rules:
                n = str(r.id)[-2:]
                if n not in WSPOLNE:
                    w[n] = {"tytul": r.title, "technika": next(t.name.upper() for t in r.tags if re.match(r"t\d", t.name)), "q": r.get_conversion_result(), "kor": isinstance(r, self.K)}
        return w

    def esql(self, tekst, nr):
        for r in self.C.from_yaml(tekst).rules:
            if str(r.id).endswith(nr):
                return self.E(self.pot()).convert_rule(r)[0]


def uruchom(reg, ev):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    db.execute("CREATE TABLE logs(" + ",".join(f"`{k}` " + ("INTEGER" if k in ("EventID", "LogonType") else "TEXT") for k in KOL) + ", nr INTEGER)")
    db.executemany(f"INSERT INTO logs VALUES({','.join('?' * (len(KOL) + 1))})", [tuple(None if e.get(k) is None else e[k] if isinstance(e[k], int) else str(e[k]) for k in KOL) + (i,) for i, e in enumerate(ev)])
    w = {}
    for n, r in reg.items():
        wier = [x for q in r["q"] for x in db.execute(q)]
        if wier:
            w[n] = {"ile": len(wier), "nr": [] if r["kor"] else [x["nr"] for x in wier]}
    db.close()
    return w


def ocen(reg, dane, opis):
    w = []
    for n, (o, techniki) in opis.items():
        tr = uruchom(reg, dane[n])
        w.append({"opis": o, "techniki": techniki, "wlasciwe": sorted(k for k in tr if reg[k]["technika"] in techniki), "inne": sorted(k for k in tr if reg[k]["technika"] not in techniki)})
    return {"wyniki": w, "wlasciwe": sum(bool(x["wlasciwe"]) for x in w), "jakikolwiek": sum(bool(x["wlasciwe"] or x["inne"]) for x in w), "razem": len(w)}


def licz(kat):
    S = Silnik()
    T = {n: (KAT / f"{n}.yml").read_text(encoding="utf-8") for n in ("przed", "sprint_v1", "sprint_v2")}
    lint = {n: S.lint(t) for n, t in T.items()}
    assert not any(lint.values()), lint
    P = S.reguly(T["przed"])
    Z = {"przed": P, "v1": {**P, **S.reguly(T["sprint_v1"])}, "v2": {**P, **S.reguly(T["sprint_v2"])}}
    dane = {n: wczytaj(kat, n) for n in [*PISANIE, *ODLOZONE, *KONCOWE, *NEGATYWY, *TLO]}
    w = {"commit": COMMIT[:12], "reguly": {k: {n: {"tytul": r["tytul"], "technika": r["technika"]} for n, r in v.items()} for k, v in Z.items()}}
    w["zdarzen"] = {"pisanie": sum(len(dane[n]) for n in PISANIE), "odlozone": sum(len(dane[n]) for n in ODLOZONE), "koncowe": sum(len(dane[n]) for n in KONCOWE), "negatywy": sum(len(dane[n]) for n in NEGATYWY), "tlo": sum(len(dane[n]) for n in TLO)}
    for zb, op in (("pisanie", PISANIE), ("odlozone", ODLOZONE), ("koncowe", KONCOWE)):
        w[zb] = {v: ocen(r, dane, op) for v, r in Z.items()}
    for zb, op in (("negatywy", NEGATYWY), ("tlo", TLO)):
        w[zb] = {v: {os.path.basename(n): sorted(uruchom(r, dane[n])) for n in op} for v, r in Z.items()}
    wsz = {**PISANIE, **ODLOZONE}
    tech = sorted({t for _, ts in {**wsz, **KONCOWE}.values() for t in ts})
    w["techniki"] = {t: {v: [sum(any(Z[v][k]["technika"] == t for k in x["wlasciwe"]) for zb in ("pisanie", "odlozone") for x in w[zb][v]["wyniki"] if t in x["techniki"]), sum(t in ts for _, ts in wsz.values())] for v in Z} for t in tech}
    # koszt: miesiąc legalnych działań
    M = miesiac()
    bez = {n: t for n, t in T.items()}
    for n in ("sprint_v1", "sprint_v2"):
        bez[n] = re.sub(r" and not (wdrozenia|konfiguracja|agent|raporty|zarzadzane)\b", "", T[n])
    w["miesiac"] = {"zdarzen": len(M)}
    for v, n in (("v1", "sprint_v1"), ("v2", "sprint_v2")):
        a, b = uruchom({**P, **S.reguly(T[n])}, M), uruchom({**P, **S.reguly(bez[n])}, M)
        w["miesiac"][v] = {"z_wyjatkami": {k: x["ile"] for k, x in a.items()}, "bez_wyjatkow": {k: x["ile"] for k, x in b.items()},
                           "naduzycia": sorted(e["naduzycie"] for i, e in enumerate(M) if e.get("naduzycie") and i in a.get(e["naduzycie"], {"nr": []})["nr"])}
    w["miesiac"]["przed"] = {k: x["ile"] for k, x in uruchom(P, M).items()}
    w["esql"] = S.esql(T["sprint_v2"], "03")
    return w


def main():
    arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
    tym = tempfile.mkdtemp(prefix="ns2710_", dir=os.environ.get("LAB_TMP"))
    try:
        pak, kat = arg("--pakiety") or tym + "/pakiety", arg("--dane") or tym
        if not os.path.isdir(pak):
            subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", pak, *PAKIETY], check=True)
        sys.path.insert(0, pak)
        wynik = licz(kat)
    finally:
        shutil.rmtree(tym, ignore_errors=True)
    if "--json" in sys.argv:
        print(json.dumps(wynik, ensure_ascii=False))
        return
    for k, v in wynik.items():
        if k in ("pisanie", "odlozone", "koncowe"):
            for wer, x in v.items():
                print("==", k, wer, "właściwa reguła:", x["wlasciwe"], "dowolna:", x["jakikolwiek"], "z", x["razem"])
                for y in x["wyniki"]:
                    print("    ", y["opis"].ljust(32), ",".join(y["techniki"]).ljust(20), y["wlasciwe"], y["inne"])
        else:
            print(k, json.dumps(v, ensure_ascii=False))


if __name__ == "__main__":
    main()
