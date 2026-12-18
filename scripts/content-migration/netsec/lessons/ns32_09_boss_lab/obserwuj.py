"""W kontenerze: uruchamia próbkę pod strace, w trakcie pracy przeszukuje jej zapisywalną pamięć, na końcu wypisuje JSON."""
import json, os, re, subprocess, sys, time

p = subprocess.Popen(['strace', '-f', '-qq', '-s', '300', '-e', 'trace=execve,open,openat,chmod,connect,nanosleep,clock_nanosleep', '-o', '/tmp/st', *sys.argv[1:]])
time.sleep(1.2)
pam = []
for d in os.listdir('/proc'):
    try:
        if not d.isdigit() or os.readlink('/proc/%s/exe' % d) != os.path.realpath(sys.argv[1]):
            continue
        with open('/proc/%s/maps' % d) as f, open('/proc/%s/mem' % d, 'rb', 0) as m:
            for l in f:
                a, pr, _, _, _, *sc = l.split(maxsplit=5)
                if pr.startswith('rw'):
                    s, e = (int(v, 16) for v in a.split('-'))
                    m.seek(s)
                    b = m.read(e - s)
                    for x in re.finditer(rb'LAB2[\s\S]{124}', b):
                        pam.append([sc[0].strip() if sc else 'anonimowy', [t.decode() for t in re.findall(rb'[\x20-\x7e]{5,}', x[0])]])
    except (OSError, ValueError):
        continue
p.wait(40)
st = open('/tmp/st', errors='replace').read().splitlines()
otw = [(m[1], 'zapis' if re.search('O_WRONLY|O_RDWR', m[2]) else 'odczyt') for x in st if (m := re.search(r'open(?:at)?\([^"]*"([^"]+)", ([^)]*)\) = \d', x))]
exe = [m[1] for x in st if (m := re.search(r'execve\("([^"]+)".*= 0$', x))]
print(json.dumps({'kod': p.returncode, 'pamiec': pam, 'pliki': [list(x) for x in dict.fromkeys(otw) if not x[0].startswith(('/lib', '/usr/lib', '/etc/ld', '/etc/hosts', '/etc/resolv'))], 'procesy': exe, 'cron': open('/etc/crontabs/root').read().strip().splitlines()[-1]}))
