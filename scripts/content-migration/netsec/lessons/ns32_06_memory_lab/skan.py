"""Uruchamia nieszkodliwe procesy szkoleniowe i przegląda ich pamięć przez /proc — prosty odpowiednik malfind dla Linuksa."""
import json, mmap, os, re, shutil, subprocess, sys, time

if len(sys.argv) > 1 and sys.argv[1] == 'wstrzykniety':       # anonimowy obszar rwx z nagłówkiem ELF i słowem TEST
    m = mmap.mmap(-1, 4096, flags=mmap.MAP_PRIVATE | mmap.MAP_ANONYMOUS, prot=mmap.PROT_READ | mmap.PROT_WRITE | mmap.PROT_EXEC)
    m.write(b'\x7fELF\x02\x01\x01' + b'TEST')
    time.sleep(60)
    sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'bezplikowy':         # program uruchomiony z pamięci, bez pliku na dysku
    fd = os.memfd_create('', 0)
    with open('/bin/busybox', 'rb') as f:
        os.write(fd, f.read())
    os.execve('/proc/self/fd/%d' % fd, ['sleep', '60'], {})

P = {'java (JIT)': subprocess.Popen(['java', '-Xmx64m', '-cp', '/lab', '/lab/Czekaj.java'], stdout=subprocess.PIPE),
     'python zwykły': subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)']),
     'obszar z nagłówkiem ELF': subprocess.Popen([sys.executable, sys.argv[0], 'wstrzykniety']),
     'program z memfd': subprocess.Popen([sys.executable, sys.argv[0], 'bezplikowy']),
     'sleep z dysku': subprocess.Popen(['sleep', '60'])}
P['java (JIT)'].stdout.readline()
time.sleep(1)
W = []
for nazwa, p in P.items():
    ob = []
    with open('/proc/%d/maps' % p.pid) as f, open('/proc/%d/mem' % p.pid, 'rb', 0) as mem:
        for l in f:
            a, pr, _, _, ino, *sc = l.split(maxsplit=5)
            sc = sc[0].strip() if sc else ''
            if 'x' in pr and ino == '0' and not sc.startswith(('[vdso', '[vsyscall')):
                s, e = (int(v, 16) for v in a.split('-'))
                mem.seek(s)
                ob.append([pr, (e - s) // 1024, mem.read(4).hex()])
    W.append([nazwa, os.readlink('/proc/%d/exe' % p.pid), len(ob), sum(o[0].startswith('rwx') for o in ob), [o for o in ob if o[2] == '7f454c46'], open('/proc/%d/comm' % p.pid).read().strip()])
for p in P.values():
    p.kill()
print(json.dumps(W))
