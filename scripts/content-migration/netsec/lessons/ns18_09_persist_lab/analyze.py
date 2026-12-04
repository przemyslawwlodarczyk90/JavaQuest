"""Analiza wykryć hayabusa (reguły Sigma) na zbiorze EVTX-ATTACK-SAMPLES — trwałość i ruch boczny (lekcja 18/09).

Czyta wynik `hayabusa dfir-timeline -t json` (tablica JSON lub JSONL) ograniczony do reguł z tagami
attack.persistence i attack.lateral_movement, agreguje: liczbę wykryć wg poziomu, wg taktyki (trwałość vs ruch
boczny — z technique_id), najczęstsze techniki MITRE, najczęstsze reguły, kanały i liczbę nagrań (komputerów).
Mapuje technique_id na taktykę i na czytelne mechanizmy (klucze Run, usługi, zadania, WMI; RDP/SMB/WinRM, PsExec).
Wypisuje JSON (ostatnia linia). Użycie: python3 analyze.py <out.json>
"""
import collections
import json
import re
import sys

# mapowanie prefiksów technik na taktykę i mechanizm (uproszczone, pod zbiór ATT&CK-SAMPLES)
PERSIST = {
    "T1547": "Klucze Run / autostart", "T1060": "Klucze Run / autostart",
    "T1543": "Usługa systemowa", "T1050": "Usługa systemowa",
    "T1053": "Zadanie harmonogramu",
    "T1546": "Wyzwalacz zdarzenia (WMI/subskrypcje)", "T1084": "Wyzwalacz zdarzenia (WMI/subskrypcje)",
    "T1136": "Utworzenie konta", "T1098": "Modyfikacja konta",
    "T1197": "BITS job", "T1505": "Komponent serwera (web shell)",
    "T1137": "Startup Office", "T1037": "Skrypty logowania", "T1574": "Przejęcie kolejności ładowania",
}
LATERAL = {
    "T1021": "Zdalne usługi (RDP/SMB/WinRM)", "T1076": "RDP", "T1028": "WinRM",
    "T1570": "Transfer narzędzi", "T1077": "Udziały administracyjne",
    "T1047": "WMI (zdalne wykonanie)", "T1569": "Usługa (PsExec)", "T1550": "Alternatywny materiał (PtH/PtT)",
    "T1534": "Wewnętrzny spearphishing",
}


def tech_ids(rulename):
    return re.findall(r"T\d{4}", rulename or "")


# klasyfikacja po tytule reguły (technique_id w ExtraFieldInfo bywa pusty) → (taktyka, mechanizm)
# kolejność ma znaczenie: pierwszy trafiony wzorzec wygrywa
TITLE_RULES = [
    (r"bits job", "trwałość", "BITS job (T1197)"),
    (r"shim|sdbinst", "trwałość", "Shim Database (T1546.011)"),
    (r"autorun|run key|currentversion.*run|registry run", "trwałość", "Klucze Run / autostart (T1547)"),
    (r"scheduled task|schtasks", "trwałość", "Zadanie harmonogramu (T1053)"),
    (r"\bservice\b.*(install|creat|new)|new service|service install", "trwałość", "Usługa systemowa (T1543)"),
    (r"wmi.*(subscription|event|persist)|eventconsumer|__eventfilter", "trwałość", "Subskrypcja zdarzeń WMI (T1546.003)"),
    (r"sticky key|utilman|accessibility|magnify|osk|narrator|sethc", "trwałość", "Backdoor dostępności (T1546.008)"),
    (r"sideload|dll search|phantom dll|load order", "trwałość", "Przejęcie ładowania DLL (T1574)"),
    (r"logon script|userinit|winlogon|shell", "trwałość", "Skrypty logowania / Winlogon (T1037/T1547)"),
    (r"startup|office template|outlook", "trwałość", "Autostart / Office (T1137/T1547)"),
    (r"account.*creat|net user.*add|new-localuser|4720", "trwałość", "Utworzenie konta (T1136)"),
    (r"dcsync|dcshadow|replicat", "trwałość", "Prawa replikacji / DCSync (T1098)"),
    (r"crackmapexec|cme|smbexec|psexec|paexec|remcom", "ruch boczny", "PsExec/CrackMapExec (T1021.002/T1569)"),
    (r"wmic|wmiexec|win32_process.*create", "ruch boczny", "WMI zdalne wykonanie (T1047)"),
    (r"winrm|wsman|powershell remoting|invoke-command", "ruch boczny", "WinRM/PS Remoting (T1021.006)"),
    (r"rdp|terminal server|remote desktop|3389|mstsc", "ruch boczny", "RDP (T1021.001)"),
    (r"admin share|c\$|admin\$|ipc\$|net use", "ruch boczny", "Udziały administracyjne (T1021.002)"),
    (r"pass the hash|pass-the-hash|overpass|seclogo|pass the ticket", "ruch boczny", "Pass-the-Hash/Ticket (T1550)"),
    (r"remote|lateral", "ruch boczny", "Inne zdalne wykonanie (T1021)"),
]
TITLE_COMPILED = [(re.compile(p, re.I), t, m) for p, t, m in TITLE_RULES]


def classify(title):
    for rx, tactic, mech in TITLE_COMPILED:
        if rx.search(title or ""):
            return tactic, mech
    return None, None


def main(path):
    raw = open(path, encoding="utf-8", errors="replace").read().strip()
    try:
        recs = json.loads(raw)
        if isinstance(recs, dict):
            recs = [recs]
    except ValueError:
        recs = []
        for line in raw.splitlines():
            line = line.strip().rstrip(",")
            if line.startswith("{") and line.endswith("}"):
                try:
                    recs.append(json.loads(line))
                except ValueError:
                    pass
    if not recs:
        # pretty-printed array: sklej i wyciągnij obiekty najwyższego poziomu
        depth = 0; buf = ""; recs = []
        for ch in raw:
            if ch == "{":
                depth += 1
            if depth:
                buf += ch
            if ch == "}":
                depth -= 1
                if depth == 0 and buf:
                    try:
                        recs.append(json.loads(buf))
                    except ValueError:
                        pass
                    buf = ""

    by_level = collections.Counter()
    by_tactic = collections.Counter()
    by_tech = collections.Counter()
    by_mech = collections.Counter()
    by_rule = collections.Counter()
    by_channel = collections.Counter()
    computers = set()
    LEVEL = {"crit": "critical", "critical": "critical", "high": "high", "med": "medium",
             "medium": "medium", "low": "low", "info": "informational", "informational": "informational"}
    for r in recs:
        lvl = LEVEL.get(str(r.get("Level", "")).lower(), str(r.get("Level", "")))
        by_level[lvl] += 1
        by_rule[r.get("RuleTitle", "?")] += 1
        by_channel[r.get("Channel", "?")] += 1
        if r.get("Computer"):
            computers.add(r["Computer"])
        rn = (r.get("ExtraFieldInfo") or {}).get("RuleName", "")
        for tid in tech_ids(rn):
            by_tech[tid] += 1
        tactic, mech = classify(r.get("RuleTitle", ""))
        if mech:
            by_mech[mech] += 1
        by_tactic[tactic or "inne/wspólne"] += 1

    out = {
        "detections": len(recs),
        "computers": len(computers),
        "by_level": dict(by_level),
        "by_tactic": dict(by_tactic),
        "top_techniques": by_tech.most_common(12),
        "top_mechanisms": by_mech.most_common(12),
        "top_rules": by_rule.most_common(12),
        "by_channel": dict(by_channel.most_common()),
        "critical_high": by_level.get("critical", 0) + by_level.get("high", 0),
    }
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1])
