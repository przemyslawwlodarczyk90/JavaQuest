"""Symulator filtrów konfiguracji Sysmon (lekcja 18/03) — uruchamiany w kontenerze przez ns18_03_sysmon_lab.py.

Wczytuje konfiguracje XML Sysmona, odtwarza logikę reguł (RuleGroup/groupRelation, Rule, warunki, onmatch include/exclude,
pierwszeństwo exclude) i stosuje je do zdarzeń Sysmon z EVTX-ATTACK-SAMPLES: które zdarzenia dana konfiguracja zapisałaby,
które odrzuciła, które nagrania ataków stałyby się „niewidoczne” i jakie nazwy reguł (RuleName) by się pojawiły.
To przybliżenie silnika Sysmona (bez zdarzeń, których konfiguracja nie definiuje — liczone jako niezapisane).
Użycie: python sysmon_sim.py <katalog_evtx> <config1.xml> [config2.xml ...]
"""
import collections
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

from evtx import PyEvtxParser

EV = {1: "ProcessCreate", 2: "FileCreateTime", 3: "NetworkConnect", 5: "ProcessTerminate", 6: "DriverLoad", 7: "ImageLoad",
      8: "CreateRemoteThread", 9: "RawAccessRead", 10: "ProcessAccess", 11: "FileCreate", 12: "RegistryEvent", 13: "RegistryEvent",
      14: "RegistryEvent", 15: "FileCreateStreamHash", 17: "PipeEvent", 18: "PipeEvent", 19: "WmiEvent", 20: "WmiEvent", 21: "WmiEvent",
      22: "DnsQuery", 23: "FileDelete", 24: "ClipboardChange", 25: "ProcessTampering", 26: "FileDeleteDetected"}


def cond_match(cond, val, pat):
    v = (val or "").lower()
    c = cond.lower()
    if c in ("contains any", "excludes any", "contains all", "excludes all"):
        parts = [p.lower() for p in pat.split(";") if p]
        if c == "contains any": return any(p in v for p in parts)
        if c == "contains all": return all(p in v for p in parts)
        if c == "excludes any": return any(p not in v for p in parts)
        if c == "excludes all": return all(p not in v for p in parts)
    p = pat.lower()
    if c == "is": return v == p
    if c == "is not": return v != p
    if c == "is any": return v in [x.lower() for x in pat.split(";")]
    if c == "contains": return p in v
    if c == "excludes": return p not in v
    if c == "begin with": return v.startswith(p)
    if c == "not begin with": return not v.startswith(p)
    if c == "end with": return v.endswith(p)
    if c == "not end with": return not v.endswith(p)
    if c == "image": return v == p or v.endswith("\\" + p)
    if c in ("less than", "more than"):
        try:
            a, b = int(v, 0), int(p, 0)
            return a < b if c == "less than" else a > b
        except ValueError:
            return False
    return False


class Rule:
    def __init__(self, conds, relation, name):
        self.conds, self.relation, self.name = conds, relation, name

    def match(self, data):
        res = [cond_match(c, data.get(f), p) for f, c, p in self.conds]
        return (all(res) if self.relation == "and" else any(res)) if res else False


def load(path):
    root = ET.parse(path).getroot()
    flt = collections.defaultdict(lambda: {"include": [], "exclude": [], "has_include": False, "has_exclude": False})
    schema = root.get("schemaversion")
    ef = root.find("EventFiltering")
    for group in ef.findall("RuleGroup"):
        grel = (group.get("groupRelation") or "or").lower()
        gname = group.get("name") or ""
        for evel in group:
            om = (evel.get("onmatch") or "").lower()
            if om not in ("include", "exclude"): continue
            f = flt[evel.tag]
            f["has_" + om] = True
            direct = []
            for ch in evel:
                if ch.tag == "Rule":
                    conds = [(x.tag, x.get("condition") or "is", x.text or "") for x in ch]
                    f[om].append(Rule(conds, (ch.get("groupRelation") or "or").lower(), ch.get("name") or gname))
                else:
                    direct.append((ch.tag, ch.get("condition") or "is", ch.text or "", ch.get("name") or gname))
            if direct:
                if grel == "and":
                    f[om].append(Rule([d[:3] for d in direct], "and", gname))
                else:
                    for d in direct: f[om].append(Rule([d[:3]], "or", d[3]))
    stats = {k: {"include": len(v["include"]), "exclude": len(v["exclude"])} for k, v in flt.items()}
    return schema, flt, stats


def decide(flt, tag, data):
    if tag not in flt: return False, None
    f = flt[tag]
    name = None
    if f["has_include"]:
        hit = next((r for r in f["include"] if r.match(data)), None)
        if hit is None: return False, None
        name = hit.name
    elif not f["has_exclude"]:
        return False, None
    if any(r.match(data) for r in f["exclude"]): return False, None
    return True, name


def main(root, configs):
    events = []
    for dp, _, fs in os.walk(root):
        for fn in fs:
            if not fn.lower().endswith(".evtx"): continue
            p = os.path.join(dp, fn)
            rel = os.path.relpath(p, root).replace("\\", "/")
            for r in PyEvtxParser(p).records_json():
                e = json.loads(r["data"]).get("Event", {})
                s = e.get("System", {})
                if s.get("Channel") != "Microsoft-Windows-Sysmon/Operational": continue
                eid = s.get("EventID")
                eid = int(eid.get("#text")) if isinstance(eid, dict) else int(eid)
                d = e.get("EventData") or {}
                events.append((rel, eid, {k: str(v) for k, v in d.items()} if isinstance(d, dict) else {}))
    by_id = collections.Counter(e[1] for e in events)
    files = sorted({e[0] for e in events})
    out = {"sysmon_events": len(events), "sysmon_files": len(files), "by_id": sorted(by_id.items()), "configs": {}}
    for cpath in configs:
        name = os.path.basename(cpath)
        schema, flt, stats = load(cpath)
        kept = collections.Counter(); per_file = collections.Counter(); names = collections.Counter()
        for rel, eid, data in events:
            tag = EV.get(eid)
            ok, rn = decide(flt, tag, data) if tag else (False, None)
            if ok:
                kept[eid] += 1; per_file[rel] += 1
                if rn: names[rn] += 1
        blind = [f for f in files if per_file[f] == 0]
        # zdarzenia „krytyczne” dla obrońcy: dostęp do lsass, zdalne wątki, klucze Run
        crit = {"lsass_access": [e for e in events if e[1] == 10 and "lsass" in e[2].get("TargetImage", "").lower()],
                "remote_thread": [e for e in events if e[1] == 8],
                "run_keys": [e for e in events if e[1] in (12, 13) and "\\currentversion\\run" in e[2].get("TargetObject", "").lower()]}
        crit_kept = {k: f"{sum(1 for e in v if decide(flt, EV[e[1]], e[2])[0])}/{len(v)}" for k, v in crit.items()}
        out["configs"][name] = {
            "schema": schema, "rules": sum(v["include"] + v["exclude"] for v in stats.values()),
            "rules_by_event": {k: v for k, v in sorted(stats.items())},
            "kept": sum(kept.values()), "kept_by_id": sorted(kept.items()),
            "blind_files": len(blind), "blind_examples": blind[:12], "critical": crit_kept,
            "top_rule_names": names.most_common(12),
        }
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
