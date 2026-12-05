"""Emulator podsystemu audytu jądra dla labu 19/03.

Docker Desktop (WSL2) nie pozwala na audyt jądra w kontenerze (netlink audytu działa tylko w początkowej
przestrzeni PID), więc scenariusz wykonuje się naprawdę pod strace (-ff -ttt), a ten moduł:
 1) parsuje reguły w składni auditctl (audit.rules): -w ŚCIEŻKA -p rwxa -k KLUCZ oraz
    -a always|never,exit -F arch=b64 -S wywołania -F pole<op>wartość -k KLUCZ; pierwsza pasująca reguła wygrywa
    (jak lista exit w jądrze), reguły 'never' wyciszają zdarzenie;
 2) odtwarza drzewo procesów (clone/fork/vfork), bieżący program (execve), uid/auid/ses z opisu kroku;
 3) zapisuje rekordy w formacie audit.log (SYSCALL, EXECVE, PATH, SOCKADDR, PROCTITLE), które czytają prawdziwe
    ausearch/aureport (-if).
Użycie: python3 emu.py RULES STEPS_JSON STRACE_DIR OUT_LOG
"""
import json
import os
import re
import shlex
import sys

SYSNO = {"execve": 59, "open": 2, "openat": 257, "creat": 85, "rename": 82, "renameat": 264, "renameat2": 316,
         "unlink": 87, "unlinkat": 263, "chmod": 90, "fchmodat": 268, "connect": 42, "init_module": 175,
         "finit_module": 313, "mkdir": 83, "mkdirat": 258, "truncate": 76, "chown": 92, "fchownat": 260}
ERRNO = {"EPERM": 1, "ENOENT": 2, "EACCES": 13, "EEXIST": 17, "ENOTDIR": 20, "EINVAL": 22, "ECONNREFUSED": 111,
         "ENETUNREACH": 101, "EINPROGRESS": 115, "ETIMEDOUT": 110, "EHOSTUNREACH": 113, "ENOEXEC": 8}
UNSET = 4294967295


# ---------------- reguły ----------------
def parse_rules(path):
    rules = []
    for raw in open(path, encoding="utf-8"):
        line = raw.split("#", 1)[0].strip()
        if not line or line.startswith(("-D", "-b", "-f", "--backlog", "-e", "-r", "--loginuid")):
            continue
        t = shlex.split(line)
        r = {"action": "always", "syscalls": set(), "fields": [], "key": None, "watch": None, "perm": "rwxa", "src": line}
        i = 0
        while i < len(t):
            a = t[i]
            if a == "-w":
                r["watch"] = t[i + 1].rstrip("/") or "/"; i += 2
            elif a == "-p":
                r["perm"] = t[i + 1]; i += 2
            elif a == "-k":
                r["key"] = t[i + 1]; i += 2
            elif a == "-a":
                r["action"] = t[i + 1].split(",")[0]; i += 2
            elif a == "-S":
                r["syscalls"] |= set(t[i + 1].split(",")); i += 2
            elif a == "-F":
                m = re.match(r"(\w+)(!=|>=|<=|=|>|<)(.*)", t[i + 1])
                f, op, v = m.groups()
                if f == "key":
                    r["key"] = v
                elif f != "arch":
                    r["fields"].append((f, op, v))
                i += 2
            else:
                i += 1
        rules.append(r)
    return rules


def cmp(a, op, b):
    return {"=": a == b, "!=": a != b, ">=": a >= b, "<=": a <= b, ">": a > b, "<": a < b}[op]


def ev_perm(ev):
    """Klasa operacji zdarzenia wg uprawnień watcha: r w x a."""
    sc, fl = ev["syscall"], ev.get("flags", "")
    if sc == "execve":
        return "x"
    if sc in ("open", "openat"):
        return "w" if re.search(r"O_WRONLY|O_RDWR|O_CREAT|O_TRUNC|O_APPEND", fl) else "r"
    if sc in ("creat", "rename", "renameat", "renameat2", "unlink", "unlinkat", "mkdir", "mkdirat", "truncate"):
        return "w"
    if sc in ("chmod", "fchmodat", "chown", "fchownat"):
        return "a"
    return None


def field_val(ev, f):
    if f in ("uid", "euid", "auid", "gid"):
        return ev[f]
    if f == "success":
        return 1 if ev["ret"] >= 0 else 0
    if f == "exe":
        return ev["exe"]
    if f in ("dir", "path"):
        return ev.get("path") or ""
    return None


def match(rules, ev):
    for r in rules:
        if r["watch"]:
            p = ev.get("path")
            perm = ev_perm(ev)
            if not p or not perm or perm not in r["perm"]:
                continue
            if not (p == r["watch"] or p.startswith(r["watch"] + "/")):
                continue
        else:
            if ev["syscall"] not in r["syscalls"] and "all" not in r["syscalls"]:
                continue
        ok = True
        for f, op, v in r["fields"]:
            val = field_val(ev, f)
            if f in ("uid", "euid", "auid", "gid", "success"):
                vv = UNSET if v in ("unset", "-1", "4294967295") else int(v)
                ok = cmp(val, op, vv)
            elif f == "dir":
                ok = (val == v or val.startswith(v.rstrip("/") + "/")) if op == "=" else not (val == v or val.startswith(v.rstrip("/") + "/"))
            else:
                ok = cmp(val, op, v)
            if not ok:
                break
        if not ok:
            continue
        return r
    return None


# ---------------- strace ----------------
LINE = re.compile(r"^(\d+\.\d+) (\w+)\((.*)\) += (-?\d+|\?)(?: (\w+))?")


def parse_args(s):
    """Wyciąga napisy w cudzysłowach i tablicę argv z wywołania strace."""
    strs = re.findall(r'"((?:[^"\\]|\\.)*)"', s)
    return [bytes(x, "utf-8").decode("unicode_escape").encode("latin-1").decode("utf-8", "replace") for x in strs]


OFLAGS = {"O_WRONLY": 0x1, "O_RDWR": 0x2, "O_CREAT": 0x40, "O_EXCL": 0x80, "O_NOCTTY": 0x100, "O_TRUNC": 0x200,
          "O_APPEND": 0x400, "O_NONBLOCK": 0x800, "O_DIRECTORY": 0x10000, "O_NOFOLLOW": 0x20000, "O_CLOEXEC": 0x80000}


def argvals(sc, args):
    """Wartości rejestrów a0-a3 tak, jak zapisałoby je jądro (tylko to, co interpretuje ausearch)."""
    a = [0, 0, 0, 0]
    fl = re.search(r"(O_[A-Z_|]+)", args)
    mode = re.findall(r",\s*(0[0-7]+)\)?$", args)
    if sc in ("open", "openat") and fl:
        a[1 if sc == "open" else 2] = sum(OFLAGS.get(x, 0) for x in fl.group(1).split("|"))
    if sc in ("chmod", "fchmodat") and mode:
        a[1 if sc == "chmod" else 2] = int(mode[-1], 8)
    return a


def load_step(step, sdir, rules, counters, out, ses_base):
    files = sorted(f for f in os.listdir(sdir) if f.startswith(step["id"] + "."))
    pids = {int(f.split(".")[-1]): os.path.join(sdir, f) for f in files}
    lines = []
    for pid, f in pids.items():
        for l in open(f, encoding="utf-8", errors="replace"):
            m = LINE.match(l.strip())
            if m:
                lines.append((float(m.group(1)), pid, m))
    lines.sort()
    parent, exe, comm, argv = {}, {}, {}, {}
    root_pid = min(pids) if pids else 0
    exe[root_pid], comm[root_pid] = step.get("exe0", "/usr/bin/bash"), step.get("comm0", "bash")
    cwd = step.get("cwd", "/")
    for ts, pid, m in lines:
        sc, args, ret, err = m.group(2), m.group(3), m.group(4), m.group(5)
        if ret == "?":
            continue
        ret = int(ret)
        if sc in ("clone", "clone3", "fork", "vfork"):
            if ret > 0:
                parent[ret] = pid
                exe[ret], comm[ret] = exe.get(pid, ""), comm.get(pid, "")
            continue
        if sc not in SYSNO:
            continue
        strs = parse_args(args)
        ev = {"ts": ts, "pid": pid, "ppid": parent.get(pid, step.get("ppid", 1)), "syscall": sc, "ret": ret,
              "uid": step["uid"], "euid": step["uid"], "gid": step["gid"], "auid": step["auid"], "ses": step["ses"],
              "tty": step.get("tty", "(none)"), "exe": exe.get(pid, ""), "comm": comm.get(pid, ""), "errno": err}
        if sc == "execve":
            ev["path"] = strs[0] if strs else ""
            ev["argv"] = strs[1:]
            if ret == 0:
                exe[pid] = ev["path"]
                comm[pid] = os.path.basename(ev["path"])[:15]
                ev["exe"], ev["comm"] = exe[pid], comm[pid]
        elif sc in ("open", "openat", "creat", "unlink", "unlinkat", "chmod", "fchmodat", "mkdir", "mkdirat", "truncate", "chown", "fchownat"):
            if not strs:
                continue
            p = strs[0]
            ev["path"] = p if p.startswith("/") else os.path.normpath(os.path.join(cwd, p))
            ev["flags"] = args
            ev["a"] = argvals(sc, args)
        elif sc in ("rename", "renameat", "renameat2"):
            if len(strs) < 2:
                continue
            ev["path"] = strs[1] if strs[1].startswith("/") else os.path.normpath(os.path.join(cwd, strs[1]))
            ev["flags"] = "O_CREAT"
        elif sc == "connect":
            mm = re.search(r'sin_port=htons\((\d+)\), sin_addr=inet_addr\("([\d.]+)"\)', args)
            m6 = re.search(r'sin6_port=htons\((\d+)\).*inet_pton\(AF_INET6, "([^"]+)"', args)
            if mm:
                ev["port"], ev["addr"], ev["fam"] = int(mm.group(1)), mm.group(2), 4
            elif m6:
                ev["port"], ev["addr"], ev["fam"] = int(m6.group(1)), m6.group(2), 6
            else:
                continue
            if ret < 0 and err == "EINPROGRESS":
                pass
        r = match(rules, ev)
        counters["evaluated"] += 1
        if not r or r["action"] == "never":
            if r:
                counters["never"] += 1
            continue
        counters["records"] += 1
        counters["by_key"][r["key"] or "(brak)"] = counters["by_key"].get(r["key"] or "(brak)", 0) + 1
        write(out, ev, r, counters)


def hexs(s):
    return s.encode("utf-8").hex().upper()


def q(s):
    return '"' + s + '"' if re.fullmatch(r'[\x21-\x7e]*', s) and '"' not in s else hexs(s)


def write(out, ev, r, counters):
    counters["serial"] += 1
    stamp = "audit(%.3f:%d)" % (ev["ts"], counters["serial"])
    ok = ev["ret"] >= 0
    ex = ev["ret"] if ok else -ERRNO.get(ev["errno"] or "", 1)
    items = 1 if ev.get("path") else 0
    key = '"%s"' % r["key"] if r["key"] else "(null)"
    out.append("type=SYSCALL msg=%s: arch=c000003e syscall=%d success=%s exit=%d a0=%x a1=%x a2=%x a3=%x items=%d ppid=%d pid=%d "
               "auid=%d uid=%d gid=%d euid=%d suid=%d fsuid=%d egid=%d sgid=%d fsgid=%d tty=%s ses=%d comm=\"%s\" exe=\"%s\" "
               "subj=unconfined key=%s" % (stamp, SYSNO[ev["syscall"]], "yes" if ok else "no", ex, *ev.get("a", [0, 0, 0, 0]), items, ev["ppid"], ev["pid"],
                                          ev["auid"], ev["uid"], ev["gid"], ev["euid"], ev["uid"], ev["uid"], ev["gid"], ev["gid"],
                                          ev["gid"], ev["tty"], ev["ses"], ev["comm"], ev["exe"], key))
    if ev["syscall"] == "execve" and ok:
        argv = ev.get("argv", [])
        out.append("type=EXECVE msg=%s: argc=%d %s" % (stamp, len(argv), " ".join("a%d=%s" % (i, q(a)) for i, a in enumerate(argv))))
    if ev["syscall"] == "connect":
        if ev["fam"] == 4:
            sa = "0200" + "%04X" % ev["port"] + "".join("%02X" % int(x) for x in ev["addr"].split(".")) + "0000000000000000"
        else:
            import ipaddress
            sa = "0A00" + "%04X" % ev["port"] + "00000000" + ipaddress.IPv6Address(ev["addr"]).packed.hex().upper() + "00000000"
        out.append("type=SOCKADDR msg=%s: saddr=%s" % (stamp, sa))
    if ev.get("path"):
        p = ev["path"]
        try:
            st = os.stat(p)
            ino, mode, ouid, ogid = st.st_ino, "0%o" % st.st_mode, st.st_uid, st.st_gid
        except OSError:
            ino, mode, ouid, ogid = 0, "0100644", 0, 0
        nt = "CREATE" if "O_CREAT" in ev.get("flags", "") and ev["syscall"] != "execve" else "NORMAL"
        out.append("type=CWD msg=%s: cwd=\"/\"" % stamp)
        out.append("type=PATH msg=%s: item=0 name=%s inode=%d dev=08:01 mode=%s ouid=%d ogid=%d rdev=00:00 nametype=%s "
                   "cap_fp=0 cap_fi=0 cap_fe=0 cap_fver=0 cap_frootid=0" % (stamp, q(p), ino, mode, ouid, ogid, nt))
    title = "\x00".join(ev.get("argv") or [ev["comm"]])
    out.append("type=PROCTITLE msg=%s: proctitle=%s" % (stamp, hexs(title)))


def main():
    rules = parse_rules(sys.argv[1])
    steps = json.load(open(sys.argv[2], encoding="utf-8"))
    counters = {"serial": 1000, "records": 0, "evaluated": 0, "never": 0, "by_key": {}}
    out = []
    for s in steps:
        load_step(s, sys.argv[3], rules, counters, out, 0)
    with open(sys.argv[4], "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    print(json.dumps({"rules": len(rules), "evaluated": counters["evaluated"], "events": counters["records"],
                      "never": counters["never"], "lines": len(out), "by_key": counters["by_key"]}))


if __name__ == "__main__":
    main()
