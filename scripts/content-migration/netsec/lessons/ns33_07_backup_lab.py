"""Lab 33/07: PostgreSQL 16 — kopia bazowa, archiwum WAL poza zasięgiem serwera i odtworzenie do wybranej chwili (PITR).

Uruchomienie:  python -I ns33_07_backup_lab.py [--json]     (Docker, obraz postgres:16)
Lab tworzy własne kontenery i wolumeny z etykietą lab=ns3307. Nie dotyka innych baz. „Atak” to DROP TABLE i usunięcie plików kopii w bazie testowej.
"""
import json, subprocess, sys, time

sys.stdout.reconfigure(encoding='utf-8')
OBRAZ, P = 'postgres:16', 'ns3307-'
L = ['--label', 'lab=ns3307', '--network', 'none']


def d(*a, ok=True, t=180):
    r = subprocess.run(['docker', *a], capture_output=True, timeout=t)
    if ok and r.returncode:
        raise RuntimeError(' '.join(a)[:200] + '\n' + r.stderr.decode('utf-8', 'replace')[-1200:])
    return r.stdout.decode('utf-8', 'replace').strip()


def sql(k, q, ok=True):
    return d('exec', k, 'psql', '-U', 'postgres', '-Atqc', q, ok=ok)


def czekaj(k, q="SELECT 1", chce='1', s=40):
    t = time.time()
    while time.time() - t < s and d('inspect', '-f', '{{.State.Running}}', k, ok=False) == 'true':
        if sql(k, q, ok=False) == chce:
            return
        time.sleep(.3)
    r = subprocess.run(['docker', 'logs', '--tail', '15', k], capture_output=True)
    raise RuntimeError('brak gotowości ' + k + '\n' + (r.stdout + r.stderr).decode('utf-8', 'replace'))


def sprzataj():
    ids = d('ps', '-aq', '--filter', 'label=lab=ns3307', ok=False).split()
    if ids:
        d('rm', '-f', '-v', *ids, ok=False)
    for v in ('lokalne', 'sejf'):
        d('volume', 'rm', P + v, ok=False)


def main():
    sprzataj()
    try:
        for v in ('lokalne', 'sejf'):
            d('volume', 'create', '--label', 'lab=ns3307', P + v)
        d('run', '--rm', *L, '-v', P + 'lokalne:/l', '-v', P + 'sejf:/s', OBRAZ, 'sh', '-c', 'chown postgres /l /s')
        # serwer widzi tylko wolumen „lokalne”; osobny kontener przenosi pliki do „sejfu”
        d('run', '-d', *L, '--name', P + 'baza', '-v', P + 'lokalne:/archiwum', '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', OBRAZ, '-c', 'wal_level=replica', '-c', 'archive_mode=on', '-c', 'archive_command=test ! -f /archiwum/%f && cp %p /archiwum/%f', '-c', 'fsync=on')
        d('run', '-d', *L, '--name', P + 'kurier', '-v', P + 'lokalne:/l:ro', '-v', P + 'sejf:/s', OBRAZ, 'sh', '-c', 'while true; do for f in /l/*; do [ -e "$f" ] && [ ! -e "/s/${f##*/}" ] && cp -a "$f" "/s/.tmp" && mv "/s/.tmp" "/s/${f##*/}"; done; sleep 0.3; done')
        b = P + 'baza'
        czekaj(b, "SELECT count(*) FROM pg_stat_archiver")
        time.sleep(1)
        czekaj(b, "SELECT count(*) FROM pg_stat_archiver")
        sql(b, 'CREATE TABLE zamowienia(id int primary key, kwota int)')
        sql(b, 'INSERT INTO zamowienia SELECT g, g%900+20 FROM generate_series(1,20000) g')
        d('exec', '-u', 'postgres', b, 'sh', '-c', 'pg_basebackup -D /archiwum/.baza -X none -c fast && mv /archiwum/.baza /archiwum/baza')
        sql(b, 'INSERT INTO zamowienia SELECT g, 100 FROM generate_series(20001,23000) g')
        chwila = sql(b, 'SELECT clock_timestamp()')
        time.sleep(1.1)
        sql(b, 'DROP TABLE zamowienia')                                  # „atak”
        sql(b, 'SELECT pg_switch_wal()')
        seg = sql(b, 'SELECT last_archived_wal FROM pg_stat_archiver')
        for _ in range(40):
            if d('exec', P + 'kurier', 'sh', '-c', 'ls /s | grep -c "^0"', ok=False) == d('exec', b, 'sh', '-c', 'ls /archiwum | grep -c "^0"') and d('exec', P + 'kurier', 'ls', '/s/baza/PG_VERSION', ok=False):
                break
            time.sleep(.3)
        time.sleep(1)
        # atakujący na serwerze kasuje kopie, do których ma dostęp
        d('exec', b, 'sh', '-c', 'rm -rf /archiwum/*')
        W = {'po_ataku_lokalnie': int(d('exec', b, 'sh', '-c', 'ls /archiwum | wc -l')), 'w_sejfie': int(d('exec', P + 'kurier', 'sh', '-c', 'ls /s | wc -l')), 'serwer_widzi_sejf': d('exec', b, 'sh', '-c', 'ls -d /s 2>/dev/null', ok=False) != '', 'tabela_po_ataku': sql(b, "SELECT to_regclass('zamowienia') IS NOT NULL")}
        d('stop', '-t', '2', b)
        t0 = time.time()

        def odtworz(nazwa, cel):
            kod = 'mkdir -p /dane && cp -r /s/baza/. /dane/ && chown -R postgres /dane && chmod 700 /dane && touch /dane/recovery.signal && printf "restore_command = \'cp /s/%%f %%p\'\\nrecovery_target_action = \'promote\'\\n' + ("recovery_target_time = \'" + cel + "\'\\n" if cel else '') + '" >> /dane/postgresql.auto.conf && chown postgres /dane/* && exec gosu postgres postgres -D /dane'
            t = time.time()
            d('run', '-d', *L, '--name', P + nazwa, '-v', P + 'sejf:/s:ro', '--entrypoint', 'bash', OBRAZ, '-c', kod)
            czekaj(P + nazwa, 'SELECT pg_is_in_recovery()', 'f')
            s = round(time.time() - t, 1)
            jest = sql(P + nazwa, "SELECT to_regclass('zamowienia') IS NOT NULL") == 't'
            return {'s': s, 'tabela': jest, 'wierszy': int(sql(P + nazwa, 'SELECT count(*) FROM zamowienia')) if jest else 0, 'suma': int(sql(P + nazwa, 'SELECT sum(kwota) FROM zamowienia')) if jest else 0}
        W['do_chwili'] = odtworz('pitr', chwila)
        W['do_konca'] = odtworz('koniec', None)
        W['rto_s'] = W['do_chwili']['s']
        W['oczekiwane'] = {'wierszy': 23000, 'suma': sum(g % 900 + 20 for g in range(1, 20001)) + 3000 * 100}
        W['sama_kopia_bazowa'] = 20000
        W['segment'] = len(seg)
        print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))
    finally:
        sprzataj()


if __name__ == '__main__':
    main()
