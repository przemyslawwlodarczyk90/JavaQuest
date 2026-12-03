"""MiniIOS — emulator CLI urządzenia sieciowego w stylu IOS do laboratoriów automatyzacji (14/05, 14/07).

Uruchamiany przez sshd jako ForceCommand: python3 miniios.py <nazwa>. Stan w /var/lib/miniios/<nazwa>.json
(running) i <nazwa>.startup.json (startup). Obsługuje: terminal length/width, show version, show ip interface brief,
show interfaces description, show running-config [| include|section|begin wzorzec], show startup-config,
show vlan brief, show access-lists, configure terminal, interface (description, ip address, shutdown, ip access-group),
vlan (name), ip access-list extended (permit/deny/remark i ich „no”), ntp server, logging host, exit, end,
write memory, copy running-config startup-config (z pytaniem o nazwę pliku, jak IOS).
"""
import json
import os
import re
import sys
import time

NAME = sys.argv[1]
PATH = f"/var/lib/miniios/{NAME}.json"
START = f"/var/lib/miniios/{NAME}.startup.json"
BOOT = float(open("/var/lib/miniios/boot").read()) if os.path.exists("/var/lib/miniios/boot") else time.time()
INVALID = "% Invalid input detected at '^' marker."
PROMPTS = {None: "(config)#", "if": "(config-if)#", "vlan": "(config-vlan)#", "acl": "(config-ext-nacl)#"}


def load(p):
    return json.load(open(p))


def save(p, st):
    json.dump(st, open(p, "w"), indent=1)


def running(st):
    out = ["Building configuration...", "", "Current configuration : 1024 bytes", "!", f"hostname {st['hostname']}", "!"]
    for vid, v in sorted(st.get("vlans", {}).items(), key=lambda x: int(x[0])):
        out += [f"vlan {vid}", f" name {v['name']}", "!"]
    for n, i in st["interfaces"].items():
        out.append(f"interface {n}")
        if i.get("description"):
            out.append(f" description {i['description']}")
        out.append(f" ip address {i['ip']} {i['mask']}" if i.get("ip") else " no ip address")
        for d, acl in sorted(i.get("acl", {}).items()):
            out.append(f" ip access-group {acl} {d}")
        if not i["enabled"]:
            out.append(" shutdown")
        out.append("!")
    for name, entries in st.get("acls", {}).items():
        out += [f"ip access-list extended {name}"] + [f" {e}" for e in entries] + ["!"]
    out += [f"ntp server {s}" for s in st["ntp"]] + [f"logging host {s}" for s in st["logging"]] + ["!", "end"]
    return "\n".join(out)


def pipe(text, flt):
    kind, _, pat = flt.strip().partition(" ")
    lines = text.splitlines()
    if kind in ("include", "i", "inc"):
        return "\n".join(l for l in lines if re.search(pat, l))
    if kind in ("begin", "b"):
        idx = next((k for k, l in enumerate(lines) if re.search(pat, l)), len(lines))
        return "\n".join(lines[idx:])
    if kind in ("section", "s"):
        out, take = [], False
        for l in lines:
            if not l.startswith(" "):
                take = bool(re.search(pat, l))
            if take:
                out.append(l)
        return "\n".join(out)
    return INVALID


def show(st, cmd):
    if cmd == "show version":
        up = int(time.time() - BOOT)
        return (f"LabOS Software, Version {st['version']}\nTechnical Support: https://lab.invalid\n\n"
                f"{st['hostname']} uptime is {up // 3600} hours, {up % 3600 // 60} minutes, {up % 60} seconds\n"
                f"System image file is \"flash:labos-{st['version']}.bin\"\n\n"
                f"Model number: {st['model']}\nProcessor board ID {st['serial']}\n"
                f"{len(st['interfaces'])} Gigabit Ethernet interfaces\n"
                f"Configuration register is 0x2102")
    if cmd in ("show ip interface brief", "show ip int brief", "sh ip int br"):
        rows = ["Interface              IP-Address      OK? Method Status                Protocol"]
        for n, i in st["interfaces"].items():
            status = "up" if i["enabled"] else "administratively down"
            proto = "up" if i["enabled"] and i.get("link", True) else "down"
            if i["enabled"] and not i.get("link", True):
                status = "down"
            rows.append(f"{n:<23}{i.get('ip') or 'unassigned':<16}YES manual {status:<22}{proto}")
        return "\n".join(rows)
    if cmd == "show interfaces description":
        rows = ["Interface                      Status         Protocol Description"]
        for n, i in st["interfaces"].items():
            s = "up" if i["enabled"] else "admin down"
            rows.append(f"{n:<31}{s:<15}{('up' if i['enabled'] and i.get('link', True) else 'down'):<9}{i.get('description', '')}")
        return "\n".join(rows)
    if cmd == "show vlan brief":
        rows = ["VLAN Name                             Status    Ports", "---- -------------------------------- --------- ------"]
        rows += [f"{vid:<5}{v['name']:<33}active" for vid, v in sorted(st.get("vlans", {}).items(), key=lambda x: int(x[0]))]
        return "\n".join(rows)
    if cmd == "show access-lists":
        rows = []
        for name, entries in st.get("acls", {}).items():
            rows.append(f"Extended IP access list {name}")
            rows += [f"    {10 * (k + 1)} {e}" for k, e in enumerate(e for e in entries if not e.startswith("remark"))]
        return "\n".join(rows)
    if cmd in ("show running-config", "show run"):
        return running(st)
    if cmd == "show startup-config":
        return running(load(START))
    return None


def handle(st, mode, ctx, line):
    """ctx: None (config globalny) albo krotka (rodzaj, nazwa): ("if", "Gi0/1"), ("vlan", "10"), ("acl", "MGMT-IN")."""
    w = line.split()
    if not w:
        return mode, ctx, ""
    cmd = " ".join(w)
    if mode == "exec":
        if cmd in ("enable",) or cmd.startswith("terminal "):
            return mode, ctx, ""
        base, bar, flt = cmd.partition(" | ")
        out = show(st, base)
        if out is not None:
            return mode, ctx, pipe(out, flt) if bar else out
        if cmd in ("configure terminal", "conf t"):
            return "config", None, "Enter configuration commands, one per line.  End with CNTL/Z."
        if cmd in ("write memory", "write mem", "wr"):
            save(START, st)
            return mode, ctx, "Building configuration...\n[OK]"
        if cmd == "copy running-config startup-config":
            try:
                input("Destination filename [startup-config]? ")
            except EOFError:
                pass
            save(START, st)
            return mode, ctx, "Building configuration...\n[OK]"
        if cmd == "exit":
            raise SystemExit
        return mode, ctx, INVALID
    # tryb konfiguracji
    if cmd == "end":
        return "exec", None, ""
    if cmd == "exit":
        return ("config", None, "") if ctx else ("exec", None, "")
    if w[0] == "interface" and len(w) == 2:
        if w[1] not in st["interfaces"]:
            return mode, ctx, "% Invalid interface"
        return "config", ("if", w[1]), ""
    if w[0] == "vlan" and len(w) == 2 and w[1].isdigit():
        if not 1 <= int(w[1]) <= 4094 or 1002 <= int(w[1]) <= 1005:
            return mode, ctx, "% Command rejected: Bad VLAN list"
        st.setdefault("vlans", {}).setdefault(w[1], {"name": "VLAN" + w[1].zfill(4)})
        return "config", ("vlan", w[1]), ""
    if w[:2] == ["no", "vlan"] and len(w) == 3:
        st.get("vlans", {}).pop(w[2], None)
        return mode, None, ""
    if w[:3] == ["ip", "access-list", "extended"] and len(w) == 4:
        st.setdefault("acls", {}).setdefault(w[3], [])
        return "config", ("acl", w[3]), ""
    if w[:4] == ["no", "ip", "access-list", "extended"] and len(w) == 5:
        st.get("acls", {}).pop(w[4], None)
        return mode, None, ""
    for key, word in (("ntp", ["ntp", "server"]), ("logging", ["logging", "host"])):   # polecenia globalne wychodzą z podtrybu
        if w[:2] == word and len(w) == 3:
            if w[2] not in st[key]:
                st[key].append(w[2])
            return mode, None, ""
        if w[:3] == ["no"] + word and len(w) == 4:
            st[key] = [x for x in st[key] if x != w[3]]
            return mode, None, ""
    if ctx and ctx[0] == "if":
        i = st["interfaces"][ctx[1]]
        if w[0] == "description":
            i["description"] = " ".join(w[1:])
        elif w[:2] == ["ip", "address"] and len(w) == 4:
            i["ip"], i["mask"] = w[2], w[3]
        elif w[:2] == ["ip", "access-group"] and len(w) == 4 and w[3] in ("in", "out"):
            i.setdefault("acl", {})[w[3]] = w[2]
        elif w[:3] == ["no", "ip", "access-group"] and len(w) == 5:
            i.get("acl", {}).pop(w[4], None)
        elif cmd == "shutdown":
            i["enabled"] = False
        elif cmd == "no shutdown":
            i["enabled"] = True
        else:
            return mode, ctx, INVALID
        return mode, ctx, ""
    if ctx and ctx[0] == "vlan":
        if w[0] == "name" and len(w) == 2:
            st["vlans"][ctx[1]]["name"] = w[1]
            return mode, ctx, ""
        return mode, ctx, INVALID
    if ctx and ctx[0] == "acl":
        entries = st["acls"][ctx[1]]
        if w[0] in ("permit", "deny", "remark"):
            if cmd not in entries:
                entries.append(cmd)
            return mode, ctx, ""
        if w[0] == "no" and len(w) > 1 and w[1] in ("permit", "deny", "remark"):
            st["acls"][ctx[1]] = [e for e in entries if e != " ".join(w[1:])]
            return mode, ctx, ""
        return mode, ctx, INVALID
    return mode, ctx, INVALID


def main():
    st = load(PATH)
    mode, ctx = "exec", None
    while True:
        prompt = st["hostname"] + ("#" if mode == "exec" else PROMPTS[ctx[0] if ctx else None])
        try:
            line = input(prompt)
        except EOFError:
            break
        try:
            mode, ctx, out = handle(st, mode, ctx, line.strip())
        except SystemExit:
            break
        save(PATH, st)
        if out:
            print(out)
        with open(f"/var/lib/miniios/{NAME}.log", "a") as f:
            f.write(f"{time.time():.3f} {line.strip()}\n")


if __name__ == "__main__":
    main()
