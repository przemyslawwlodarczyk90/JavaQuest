"""Przegląd zbioru EVTX-ATTACK-SAMPLES (lekcja 18/02) — uruchamiany w kontenerze przez ns18_02_evtx_lab.py.

Parsuje wszystkie pliki .evtx parserem `evtx` (pyevtx-rs) i wypisuje JSON: liczby zdarzeń wg kanału i identyfikatora,
rozkłady typów logowania i kodów błędów oraz przykłady kluczowych zdarzeń dla obrońcy (pola EventData).
Użycie: python evtx_survey.py <katalog_zbioru>
"""
import collections
import json
import os
import sys
import time

from evtx import PyEvtxParser


def ev(rec):
    e = rec.get("Event", {})
    sysd = e.get("System", {})
    eid = sysd.get("EventID")
    if isinstance(eid, dict):
        eid = eid.get("#text")
    data = e.get("EventData") or e.get("UserData") or {}
    if isinstance(data, dict) and len(data) == 1 and isinstance(next(iter(data.values())), dict) and "EventData" not in data:
        inner = next(iter(data.values()))
        data = inner if isinstance(inner, dict) else data
    chan = sysd.get("Channel") or "ETW: " + str(sysd.get("Provider", {}).get("#attributes", {}).get("Name", "?"))
    return int(eid) if eid is not None else -1, chan, sysd.get("Computer", "?"), sysd.get("TimeCreated", {}).get("#attributes", {}).get("SystemTime", ""), data if isinstance(data, dict) else {}


def pick(d, keys):
    return {k: str(d.get(k))[:220] for k in keys if d.get(k) not in (None, "", "-")}


def main(root):
    t0 = time.time()
    files = []
    for dp, _, fs in os.walk(root):
        files += [os.path.join(dp, f) for f in fs if f.lower().endswith(".evtx")]
    by_id = collections.Counter()
    by_chan = collections.Counter()
    logon_types = collections.Counter()
    fail_status = collections.Counter()
    k4771 = collections.Counter()
    k4769_enc = collections.Counter()
    examples = {}
    per_tactic = collections.Counter()
    errors = 0
    total = 0
    WANT = {
        (4624, "Security"): ["TargetUserName", "TargetDomainName", "LogonType", "LogonProcessName", "AuthenticationPackageName", "IpAddress", "ElevatedToken", "TargetLogonId"],
        (4625, "Security"): ["TargetUserName", "LogonType", "Status", "SubStatus", "IpAddress", "WorkstationName"],
        (4648, "Security"): ["SubjectUserName", "TargetUserName", "TargetServerName", "ProcessName"],
        (4672, "Security"): ["SubjectUserName", "PrivilegeList"],
        (4688, "Security"): ["SubjectUserName", "NewProcessName", "CommandLine", "ParentProcessName", "TokenElevationType", "MandatoryLabel"],
        (4697, "Security"): ["SubjectUserName", "ServiceName", "ServiceFileName", "ServiceAccount"],
        (4698, "Security"): ["SubjectUserName", "TaskName"],
        (4720, "Security"): ["SubjectUserName", "TargetUserName"],
        (4728, "Security"): ["SubjectUserName", "MemberName", "TargetUserName"],
        (4732, "Security"): ["SubjectUserName", "MemberSid", "TargetUserName"],
        (4662, "Security"): ["SubjectUserName", "ObjectName", "Properties", "AccessMask"],
        (4769, "Security"): ["TargetUserName", "ServiceName", "TicketEncryptionType", "TicketOptions", "IpAddress", "Status"],
        (4771, "Security"): ["TargetUserName", "Status", "IpAddress", "PreAuthType"],
        (4776, "Security"): ["TargetUserName", "Workstation", "Status"],
        (5140, "Security"): ["SubjectUserName", "ShareName", "IpAddress"],
        (5145, "Security"): ["SubjectUserName", "ShareName", "RelativeTargetName", "IpAddress"],
        (1102, "Security"): ["SubjectUserName"],
        (4656, "Security"): ["SubjectUserName", "ObjectName", "ProcessName", "AccessMask"],
        (4663, "Security"): ["SubjectUserName", "ObjectName", "ProcessName", "AccessMask"],
        (7045, "System"): ["ServiceName", "ImagePath", "ServiceType", "StartType", "AccountName"],
        (4104, "Microsoft-Windows-PowerShell/Operational"): ["ScriptBlockText", "Path"],
    }
    for f in sorted(files):
        rel = os.path.relpath(f, root).replace("\\", "/")
        tactic = rel.split("/")[0] if "/" in rel else "(katalog główny)"
        try:
            for r in PyEvtxParser(f).records_json():
                try:
                    rec = json.loads(r["data"])
                except Exception:
                    errors += 1
                    continue
                eid, chan, comp, ts, data = ev(rec)
                total += 1
                per_tactic[tactic] += 1
                by_id[(chan, eid)] += 1
                by_chan[chan] += 1
                if chan == "Security" and eid == 4624:
                    logon_types[str(data.get("LogonType"))] += 1
                if chan == "Security" and eid == 4625:
                    fail_status[str(data.get("SubStatus") or data.get("Status"))] += 1
                if chan == "Security" and eid == 4771:
                    k4771[(str(data.get("TargetUserName")), str(data.get("Status")))] += 1
                if chan == "Security" and eid == 4769:
                    k4769_enc[str(data.get("TicketEncryptionType"))] += 1
                key = (eid, chan)
                if key in WANT:
                    score = 0
                    if eid == 4624 and str(data.get("LogonType")) == "9": score = 3
                    if eid == 4688 and data.get("CommandLine"): score = 2
                    if eid == 4769 and str(data.get("TicketEncryptionType")) == "0x17": score = 3
                    if eid == 4662 and "1131f6a" in str(data.get("Properties", "")).lower(): score = 3
                    if eid == 7045 and "psexe" in str(data.get("ServiceName", "")).lower(): score = 3
                    if eid == 4104 and "minidump" in str(data.get("ScriptBlockText", "")).lower(): score = 3
                    if eid == 4625 and str(data.get("LogonType")) == "3": score = 1
                    old = examples.get(f"{chan}:{eid}")
                    if old is None or score > old["_score"]:
                        examples[f"{chan}:{eid}"] = {"_score": score, "file": rel, "time": ts, "computer": comp, "fields": pick(data, WANT[key])}
        except Exception as e:
            errors += 1
    for v in examples.values():
        v.pop("_score", None)
    out = {
        "files": len(files), "events": total, "parse_errors": errors, "seconds": round(time.time() - t0, 1),
        "channels": by_chan.most_common(12),
        "top_ids": [[c, i, n] for (c, i), n in by_id.most_common(30)],
        "security_ids": sorted([[i, n] for (c, i), n in by_id.items() if c == "Security"], key=lambda x: -x[1])[:40],
        "logon_types": logon_types.most_common(),
        "fail_status": fail_status.most_common(8),
        "k4771": [[u, s, n] for (u, s), n in k4771.most_common(8)],
        "k4769_enc": k4769_enc.most_common(),
        "per_tactic": per_tactic.most_common(),
        "examples": examples,
    }
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1])
