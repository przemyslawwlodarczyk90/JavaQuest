"""Lab 30/04: hunt osquery na flocie kontenerów z usługą Java — znajdź przejętą replikę.

Uruchomienie:  python ns30_04_linux_lab.py [--json] [--keep]
Wymaga Dockera i javac 17+. Osiem kontenerów (ok. 150 MB RAM każdy) oraz osquery z dostępem do procesów maszyny Dockera.
„Włamanie” to stały, nieszkodliwy skrypt: kopia programu nc łączy się z pustym portem w sieci labu, niczego nie oblicza ani nie wysyła.
"""
import io, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.request, zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).with_suffix('')
OBRAZ, OSQ, SIEC, P = 'ns3004-sklep:1', 'osquery/osquery:5.17.0-ubuntu24.04', 'ns3004-net', 'ns3004-'
SKLEPY = [P + 'sklep-%d' % i for i in range(1, 7)]


def d(*a, ok=True, **k):
    r = subprocess.run(['docker', *a], capture_output=True, text=True, encoding='utf-8', **k)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:200] + '\n' + r.stderr[-1500:])
    return r.stdout.strip()


def sprzataj():
    ids = d('ps', '-aq', '--filter', 'label=lab=ns3004', ok=False).split()
    if ids:
        d('rm', '-f', '-v', *ids, ok=False)
    d('network', 'rm', SIEC, ok=False)


ZAPYTANIA = {
    'potomkowie_java': """SELECT c.name kontener, p.pid, p.name proces, p.cmdline, pp.name rodzic FROM processes p JOIN processes pp ON p.parent=pp.pid
 JOIN docker_containers c ON p.cgroup_path LIKE '%'||c.id||'%' WHERE pp.name='java' AND p.name IN ('sh','bash','dash','curl','wget','nc','python3')""",
    'usuniety_plik': """SELECT c.name kontener, p.pid, p.name proces, p.path, p.on_disk, p.cmdline FROM processes p
 JOIN docker_containers c ON p.cgroup_path LIKE '%'||c.id||'%' WHERE p.on_disk=0""",
    'polaczenia': """SELECT c.name kontener, p.name proces, s.remote_address, s.remote_port, s.state FROM process_open_sockets s JOIN processes p USING(pid)
 JOIN docker_containers c ON p.cgroup_path LIKE '%'||c.id||'%' WHERE s.remote_port>0 AND s.remote_address NOT IN ('','0.0.0.0','::')""",
    'procesy_stos': """SELECT p.name proces, COUNT(DISTINCT c.name) kontenery, COUNT(*) ile FROM processes p
 JOIN docker_containers c ON p.cgroup_path LIKE '%'||c.id||'%' WHERE c.name LIKE '/ns3004-sklep%' GROUP BY p.name ORDER BY kontenery, proces""",
    'konfiguracja': "SELECT name, image, privileged, pid_namespace, state FROM docker_containers WHERE name LIKE '/ns3004%' ORDER BY name",
}


def osquery(sql):
    out = d('exec', P + 'osquery', 'osqueryi', '--json', '--docker_socket=/var/run/docker.sock', '--logger_min_status=2', sql)
    return json.loads(out[out.index('['):])


def log4shell():
    """Nagranie Sysmon dla Linuksa z prawdziwego wykorzystania Log4Shell w labie OTRF (7 kB, tylko odczyt)."""
    url = ('https://raw.githubusercontent.com/OTRF/Security-Datasets/d9d40ef123d2c87d5d3df28c96bcab4f0faccc87/datasets/compound/Log4Shell/'
           'syslog_sysmon_log4shell_cve2021_44228_jndi_reference.zip')
    z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl-lab'}), timeout=120).read()))
    wiersze = []
    for l in z.read(z.namelist()[0]).decode('utf-8').splitlines():
        m = ' '.join(map(str, json.loads(l).values())).replace('\\"', '"')
        if '<EventID>1<' in m:
            g = lambda n: (re.search(r'Name="%s">([^<]*)' % n, m) or ['', ''])[1]
            wiersze.append([g('UtcTime')[11:23], g('ParentImage').split('/')[-1], g('Image').split('/')[-1], g('User')])
    return {'starty': len(wiersze), 'java': [w for w in wiersze if w[1] == 'java'], 'dalej': [w for w in wiersze if w[1] == 'bash']}


def main():
    if '--log4shell' in sys.argv:
        return print(json.dumps(log4shell(), ensure_ascii=False))
    sprzataj()
    tmp = Path(tempfile.mkdtemp(prefix='ns3004_', dir=os.environ.get('LAB_TMP')))
    W = {'log4shell': log4shell()}
    try:
        for f in ('Dockerfile', 'pdf.sh', 'incydent.sh'):
            (tmp / f).write_text((KAT / f).read_text(encoding='utf-8'), encoding='utf-8', newline='\n')
        javac = Path(os.environ['JAVA_HOME']) / 'bin' / 'javac' if 'JAVA_HOME' in os.environ else 'javac'
        subprocess.run([str(javac), '--release', '17', '-encoding', 'UTF-8', '-d', str(tmp), str(KAT / 'Sklep.java')], check=True)
        d('build', '-q', '-t', OBRAZ, str(tmp))
        d('network', 'create', SIEC)
        run = lambda nazwa, *a: d('run', '-d', '--name', P + nazwa, '--label', 'lab=ns3004', '--network', SIEC, '--memory', '200m', *a)
        run('pula', '--network-alias', 'pula.lab', OBRAZ, 'nc', '-k', '-l', '3333')
        run('baza', '--network-alias', 'baza.lab', OBRAZ, 'java', '-Xmx64m', 'Sklep', '5432')
        time.sleep(3)
        for i in range(1, 7):
            run('sklep-%d' % i, '-e', 'LAB_BAZA=baza.lab', *(['-e', 'LAB_INCYDENT=1'] if i == 4 else []), OBRAZ)
        time.sleep(4)
        http = lambda k, s: d('exec', k, 'bash', '-c', 'exec 3<>/dev/tcp/127.0.0.1/8080; printf "GET %s HTTP/1.0\\r\\n\\r\\n" >&3; head -1 <&3' % s)
        W['http'] = [http(SKLEPY[1], '/pdf'), http(SKLEPY[4], '/pdf'), http(SKLEPY[3], '/lab')]
        time.sleep(5)
        run('osquery', '--pid', 'host', '--privileged', '-v', '/var/run/docker.sock:/var/run/docker.sock', OSQ, 'sleep', '1200')
        W['wersja'] = d('exec', P + 'osquery', 'osqueryi', '--version')
        for n, q in ZAPYTANIA.items():
            W[n] = osquery(q)
        ids = {x['name']: x['id'] for x in osquery("SELECT id,name FROM docker_containers WHERE name LIKE '/ns3004-sklep%'")}
        W['zmiany_plikow'] = {n[1:]: [[x['path'], x['change_type']] for x in osquery("SELECT path,change_type FROM docker_container_fs_changes WHERE id='%s'" % i)] for n, i in sorted(ids.items())}
        # zawartość plików przejętego kontenera przez /proc/<pid>/root — bez uruchamiania niczego w środku
        pid = next(x['pid'] for x in W['usuniety_plik'] if 'sklep-4' in x['kontener'] and x['proces'] != 'java')
        # on_disk sprawdza ścieżkę w systemie plików osquery; pewniejszy jest dopisek „(deleted)” w /proc/<pid>/exe
        W['exe'] = [[x['kontener'][1:], x['proces'], d('exec', P + 'osquery', 'readlink', '/proc/%s/exe' % x['pid'])] for x in W['usuniety_plik']]
        W['cron'] = d('exec', P + 'osquery', 'cat', f'/proc/{pid}/root/etc/cron.d/apt-sync')
        W['klucz'] = d('exec', P + 'osquery', 'cat', f'/proc/{pid}/root/root/.ssh/authorized_keys')
        W['sha_z_pamieci'] = d('exec', P + 'osquery', 'sha256sum', f'/proc/{pid}/exe').split()[0]
        W['sha_nc'] = d('exec', SKLEPY[0], 'sha256sum', '/usr/bin/nc.openbsd').split()[0]
        W['logi_sklep4'] = d('logs', SKLEPY[3])
    finally:
        if '--keep' not in sys.argv:
            sprzataj()
            d('rmi', '-f', OBRAZ, ok=False)
        shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
