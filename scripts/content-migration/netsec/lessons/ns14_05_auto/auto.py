"""Narzędzie automatyzacji z laboratorium 14/05: zbieranie faktów, porównanie ze stanem zamierzonym, szablon Jinja2,
dry-run, idempotentne wdrożenie i zapis konfiguracji. Netmiko (SSH, device_type cisco_ios) wobec emulatorów MiniIOS.
Wynik: JSON na stdout.
"""
import concurrent.futures as cf
import ipaddress
import json
import os
import re
import sys
import time

import jinja2
import yaml
from netmiko import ConnectHandler
from netmiko.exceptions import NetmikoAuthenticationException, NetmikoTimeoutException

D = os.path.dirname(os.path.abspath(__file__))
INV = yaml.safe_load(open(os.path.join(D, "inventory.yaml")))
WANT = yaml.safe_load(open(os.path.join(D, "intended.yaml")))
TPL = jinja2.Environment(loader=jinja2.FileSystemLoader(D), trim_blocks=True, lstrip_blocks=True, undefined=jinja2.StrictUndefined).get_template("device.j2")


def params(dev, password=None):
    return dict(device_type=INV["defaults"]["device_type"], host=dev["host"], username=INV["defaults"]["username"],
                password=password or os.environ["NET_PASS"], conn_timeout=3, fast_cli=False)


def facts(dev):
    t = time.time()
    try:
        with ConnectHandler(**params(dev)) as c:
            ver = c.send_command("show version")
            brief = c.send_command("show ip interface brief")
    except NetmikoTimeoutException:
        return dict(name=dev["name"], ok=False, error="timeout", seconds=round(time.time() - t, 2))
    except NetmikoAuthenticationException:
        return dict(name=dev["name"], ok=False, error="auth", seconds=round(time.time() - t, 2))
    ifs = {}
    for line in brief.splitlines()[1:]:
        p = line.split()
        if len(p) >= 6:
            ifs[p[0]] = dict(ip=p[1], status=" ".join(p[4:-1]), protocol=p[-1])
    return dict(name=dev["name"], ok=True, seconds=round(time.time() - t, 2),
                version=re.search(r"Version (\S+)", ver).group(1), model=re.search(r"Model number: (\S+)", ver).group(1),
                serial=re.search(r"board ID (\S+)", ver).group(1), uptime=re.search(r"uptime is (.*)", ver).group(1),
                interfaces=ifs, raw_version=ver.splitlines()[0], raw_brief=brief)


def collect(parallel):
    t = time.time()
    if parallel:
        with cf.ThreadPoolExecutor(max_workers=8) as ex:
            res = list(ex.map(facts, INV["devices"]))
    else:
        res = [facts(d) for d in INV["devices"]]
    return res, round(time.time() - t, 2)


def parse_running(txt):
    st = dict(interfaces={}, ntp=[], logging=[])
    cur = None
    for line in txt.splitlines():
        if line.startswith("interface "):
            cur = st["interfaces"].setdefault(line.split()[1], dict(description="", ip=None, mask=None, enabled=True))
        elif line.startswith(" ") and cur is not None:
            w = line.split()
            if w[0] == "description":
                cur["description"] = " ".join(w[1:])
            elif w[:2] == ["ip", "address"]:
                cur["ip"], cur["mask"] = w[2], w[3]
            elif w == ["shutdown"]:
                cur["enabled"] = False
        else:
            cur = None
            if line.startswith("ntp server "):
                st["ntp"].append(line.split()[2])
            elif line.startswith("logging host "):
                st["logging"].append(line.split()[2])
    return st


def desired(name):
    d = WANT["devices"][name]
    ifs = {}
    for n, i in d["interfaces"].items():
        net = ipaddress.ip_interface(i["address"])
        ifs[n] = dict(description=i["description"], ip=str(net.ip), mask=str(net.netmask), enabled=i.get("enabled", True))
    return dict(interfaces=ifs, ntp=WANT["ntp"], logging=WANT["logging"])


def plan(want, have):
    cmds, drift = [], []
    for n, w in want["interfaces"].items():
        h = have["interfaces"].get(n, {})
        sub = []
        if h.get("description") != w["description"]:
            sub.append(f"description {w['description']}"); drift.append(f"{n}: opis „{h.get('description')}” ≠ „{w['description']}”")
        if (h.get("ip"), h.get("mask")) != (w["ip"], w["mask"]):
            sub.append(f"ip address {w['ip']} {w['mask']}"); drift.append(f"{n}: adres {h.get('ip')} {h.get('mask')} ≠ {w['ip']} {w['mask']}")
        if h.get("enabled", True) != w["enabled"]:
            sub.append("no shutdown" if w["enabled"] else "shutdown"); drift.append(f"{n}: {'wyłączony' if w['enabled'] else 'włączony'} wbrew planowi")
        if sub:
            cmds += [f"interface {n}"] + [" " + s for s in sub] + [" exit"]
    for key, word in (("ntp", "ntp server"), ("logging", "logging host")):
        for s in want[key]:
            if s not in have[key]:
                cmds.append(f"{word} {s}"); drift.append(f"brak {word} {s}")
        for s in have[key]:
            if s not in want[key]:
                cmds.append(f"no {word} {s}"); drift.append(f"nadmiarowy {word} {s}")
    return cmds, drift


def converge(dev, apply):
    with ConnectHandler(**params(dev)) as c:
        have = parse_running(c.send_command("show running-config"))
        cmds, drift = plan(desired(dev["name"]), have)
        out = dict(name=dev["name"], drift=drift, commands=cmds, applied=False)
        if apply and cmds:
            out["session"] = c.send_config_set(cmds, error_pattern=r"% Invalid")
            out["save"] = c.save_config()
            out["applied"] = True
            after = parse_running(c.send_command("show running-config"))
            out["remaining"] = plan(desired(dev["name"]), after)[0]
            out["startup_equals_running"] = c.send_command("show startup-config").split("!", 1)[1] == c.send_command("show running-config").split("!", 1)[1]
    return out


def main():
    res = {}
    res["netmiko"] = __import__("netmiko").__version__
    seq, t_seq = collect(False)
    par, t_par = collect(True)
    res["collect"] = dict(sequential_s=t_seq, parallel_s=t_par, devices=par)
    try:
        with ConnectHandler(**params(INV["devices"][0], password="zle-haslo")):
            res["bad_password"] = "zalogowano?!"
    except NetmikoAuthenticationException as e:
        res["bad_password"] = type(e).__name__
    reachable = [d for d, f in zip(INV["devices"], par) if f["ok"]]
    want_r1 = desired("r1")
    res["rendered_r1"] = TPL.render(name="r1", **want_r1)
    res["dry_run"] = [converge(d, apply=False) for d in reachable]
    res["apply1"] = [converge(d, apply=True) for d in reachable]
    res["apply2"] = [converge(d, apply=True) for d in reachable]
    json.dump(res, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
