"""MiniIOS — emulator CLI urządzenia sieciowego w stylu IOS do laboratorium automatyzacji (14/05).

Uruchamiany przez sshd jako ForceCommand: python3 miniios.py <nazwa>. Stan w /var/lib/miniios/<nazwa>.json
(running) i <nazwa>.startup.json (startup). Obsługuje: terminal length/width, show version, show ip interface brief,
show interfaces description, show running-config, show startup-config, configure terminal, interface, description,
ip address, shutdown, no shutdown, ntp server, no ntp server, logging host, no logging host, exit, end, write memory.
"""
import json
import os
import sys
import time

NAME = sys.argv[1]
PATH = f"/var/lib/miniios/{NAME}.json"
START = f"/var/lib/miniios/{NAME}.startup.json"
BOOT = float(open("/var/lib/miniios/boot").read()) if os.path.exists("/var/lib/miniios/boot") else time.time()


def load(p):
    return json.load(open(p))


def save(p, st):
    json.dump(st, open(p, "w"), indent=1)


def running(st):
    out = ["Building configuration...", "", "Current configuration : 1024 bytes", "!", f"hostname {st['hostname']}", "!"]
    for n, i in st["interfaces"].items():
        out.append(f"interface {n}")
        if i.get("description"):
            out.append(f" description {i['description']}")
        out.append(f" ip address {i['ip']} {i['mask']}" if i.get("ip") else " no ip address")
        if not i["enabled"]:
            out.append(" shutdown")
        out.append("!")
    out += [f"ntp server {s}" for s in st["ntp"]] + [f"logging host {s}" for s in st["logging"]] + ["!", "end"]
    return "\n".join(out)


def handle(st, mode, iface, line):
    w = line.split()
    if not w:
        return mode, iface, ""
    cmd = " ".join(w)
    if mode == "exec":
        if cmd in ("enable",) or cmd.startswith("terminal "):
            return mode, iface, ""
        if cmd == "show version":
            up = int(time.time() - BOOT)
            return mode, iface, (f"LabOS Software, Version {st['version']}\nTechnical Support: https://lab.invalid\n\n"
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
            return mode, iface, "\n".join(rows)
        if cmd == "show interfaces description":
            rows = ["Interface                      Status         Protocol Description"]
            for n, i in st["interfaces"].items():
                s = "up" if i["enabled"] else "admin down"
                rows.append(f"{n:<31}{s:<15}{('up' if i['enabled'] and i.get('link', True) else 'down'):<9}{i.get('description', '')}")
            return mode, iface, "\n".join(rows)
        if cmd in ("show running-config", "show run"):
            return mode, iface, running(st)
        if cmd == "show startup-config":
            return mode, iface, running(load(START))
        if cmd in ("configure terminal", "conf t"):
            return "config", None, "Enter configuration commands, one per line.  End with CNTL/Z."
        if cmd in ("write memory", "write mem", "wr", "copy running-config startup-config"):
            save(START, st)
            return mode, iface, "Building configuration...\n[OK]"
        if cmd == "exit":
            raise SystemExit
        return mode, iface, "% Invalid input detected at '^' marker."
    # tryb konfiguracji
    if cmd == "end":
        return "exec", None, ""
    if cmd == "exit":
        return ("config", None, "") if iface else ("exec", None, "")
    if w[0] == "interface" and len(w) == 2:
        if w[1] not in st["interfaces"]:
            return mode, iface, "% Invalid interface"
        return "config", w[1], ""
    if iface:
        i = st["interfaces"][iface]
        if w[0] == "description":
            i["description"] = " ".join(w[1:])
        elif w[:2] == ["ip", "address"] and len(w) == 4:
            i["ip"], i["mask"] = w[2], w[3]
        elif cmd == "shutdown":
            i["enabled"] = False
        elif cmd == "no shutdown":
            i["enabled"] = True
        else:
            return mode, iface, "% Invalid input detected at '^' marker."
        return mode, iface, ""
    for key, word in (("ntp", ["ntp", "server"]), ("logging", ["logging", "host"])):
        if w[:2] == word and len(w) == 3:
            if w[2] not in st[key]:
                st[key].append(w[2])
            return mode, iface, ""
        if w[:3] == ["no"] + word and len(w) == 4:
            st[key] = [x for x in st[key] if x != w[3]]
            return mode, iface, ""
    return mode, iface, "% Invalid input detected at '^' marker."


def main():
    st = load(PATH)
    mode, iface = "exec", None
    while True:
        prompt = st["hostname"] + ("#" if mode == "exec" else "(config-if)#" if iface else "(config)#")
        try:
            line = input(prompt)
        except EOFError:
            break
        try:
            mode, iface, out = handle(st, mode, iface, line.strip())
        except SystemExit:
            break
        save(PATH, st)
        if out:
            print(out)
        with open(f"/var/lib/miniios/{NAME}.log", "a") as f:
            f.write(f"{time.time():.3f} {line.strip()}\n")


if __name__ == "__main__":
    main()
