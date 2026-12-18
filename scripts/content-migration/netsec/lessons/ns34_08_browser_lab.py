"""Lab 34/08: ślady pobrania pliku w prawdziwym profilu Chrome (przed i po skasowaniu historii) oraz przejęcie konta w logu Microsoft 365.

Uruchomienie:  python -I ns34_08_browser_lab.py --ual auditrecords.csv [--chrome chrome.exe] [--json]     (Windows, Node 22+, ok. 20 s)
Log: github.com/invictus-ir/o365_dataset (Invictus IR, CC BY 4.0), plik auditrecords.7z. Strony *.example działają tylko na tym komputerze.
Lab używa nowego profilu Chrome i go usuwa. Nie używaj Edge: nowy profil Edge może sam zaimportować Twoją historię z Windows.
"""
import collections, csv, json, os, re, shutil, sqlite3, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
KAT = Path(__file__).resolve().with_suffix('')
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
webkit = lambda us: datetime(1601, 1, 1, tzinfo=timezone.utc) + timedelta(microseconds=us)
TABELE = ('urls', 'visits', 'downloads', 'downloads_url_chains')


def profil(d):
    c = sqlite3.connect(f'file:{(d / "History").as_posix()}?mode=ro', uri=True)
    q = lambda s: c.execute(s).fetchall()
    w = {'wiersze': {t: q(f'SELECT count(*) FROM {t}')[0][0] for t in TABELE}}
    w['obce'] = q("SELECT count(*) FROM urls WHERE url NOT LIKE 'http://%.example/%'")[0][0]
    w['wizyty'] = [[v, u, t, z] for v, u, t, z in q('SELECT v.id, u.url, u.title, v.from_visit FROM visits v JOIN urls u ON u.id=v.url ORDER BY v.visit_time')]
    w['pobrania'] = [[Path(p).name, n, r, s] for p, n, r, s in q('SELECT target_path, total_bytes, tab_url, state FROM downloads')]
    w['lancuch'] = [x[0] for x in q('SELECT url FROM downloads_url_chains ORDER BY id, chain_index')]
    w['czas_surowy'] = q('SELECT start_time FROM downloads')[0][0]
    c.close()
    c = sqlite3.connect(f'file:{(d / "Network/Cookies").as_posix()}?mode=ro', uri=True)
    w['ciasteczka'] = [list(x) for x in c.execute('SELECT DISTINCT host_key, name, length(value), length(encrypted_value)>0 FROM cookies')]
    c.close()
    return w


def przegladarka(W):
    t = Path(tempfile.mkdtemp(prefix='ns3408_', dir=os.environ.get('LAB_TMP')))
    try:
        r = subprocess.run(['node', str(KAT / 'przegladaj.cjs'), str(t), arg('--chrome', CHROME)], capture_output=True, text=True, encoding='utf-8', timeout=80)
        if '"ok"' not in r.stdout:
            raise RuntimeError(r.stdout + r.stderr[-800:])
        W['przed'], W['po'] = profil(t / 'przed'), profil(t / 'po')
        if W['przed']['obce']:
            raise RuntimeError('Profil zawiera obcą historię; przerywam')
        us = W['przed']['czas_surowy']
        W['czas'] = [us, webkit(us).isoformat(timespec='seconds')]
        W['motw'] = [x for x in open(str(t / 'pobrane/czcionki.zip') + ':Zone.Identifier', encoding='utf-8').read().splitlines() if '=' in x]
    finally:
        shutil.rmtree(t, ignore_errors=True)


def m365(W):
    csv.field_size_limit(10**8)
    with open(arg('--ual'), encoding='utf-8-sig') as f:
        R = [json.loads(r['AuditData']) for r in csv.DictReader(f) if (r['AuditData'] or '').startswith('{')]
    A = list({a['Id']: a for a in R}.values())
    W['ual'] = {'rekordow': len(R), 'unikalnych': len(A), 'od': min(a['CreationTime'] for a in A)[:10], 'do': max(a['CreationTime'] for a in A)[:10]}
    ludzie = [a for a in A if '@dutchmasterz' in (a.get('UserId') or '').lower()]
    W['ual']['ludzie'] = len(ludzie)
    zle = [a for a in A if a['Operation'] == 'UserLoginFailed']
    W['ual']['nieudane'], W['ual']['nieudane_z_success'] = len(zle), sum(a.get('ResultStatus') == 'Success' for a in zle)
    ip = lambda a: re.sub(r'^(\d+\.\d+\.\d+\.\d+):\d+$', r'\1', a.get('ClientIP') or a.get('ClientIPAddress') or '')
    K = sorted((a for a in ludzie if a['UserId'].lower().startswith('a.thulile')), key=lambda a: a['CreationTime'])
    W['logowania_ip'] = collections.Counter(ip(a) for a in K if a['Operation'] == 'UserLoggedIn').most_common(2)
    obcy = '62.149.20.10'
    W['obcy_od'] = next(a['CreationTime'] for a in K if ip(a) == obcy)
    os_ = []
    for a in K:
        if not '2021-04-16T12:04' <= a['CreationTime'] < '2021-04-16T12:16':
            continue
        p = {x['Name']: str(x['Value']).split('/')[-1] for x in a.get('Parameters', [])}
        if a['Operation'] in ('New-InboxRule', 'New-TransportRule', 'Add-MailboxPermission', 'Add-RecipientPermission', 'Set-Mailbox'):
            os_.append([a['CreationTime'][11:], a['Operation'], {k: v for k, v in p.items() if k in ('Name', 'From', 'DeleteMessage', 'BlindCopyTo', 'SubjectOrBodyContainsWords', 'SetAuditSeverity', 'Identity', 'User', 'Trustee', 'AccessRights', 'GrantSendOnBehalfTo')}, 'obcy' if ip(a) == obcy else 'Microsoft' if ip(a).startswith('[2a01:111:') else ip(a)])
        elif a['Operation'] == 'Add member to role.':
            os_.append([a['CreationTime'][11:], a['Operation'], {'rola': next(x['NewValue'].strip('"') for x in a['ModifiedProperties'] if x['Name'] == 'Role.DisplayName')}, ''])
    W['os'] = os_
    W['przeczytane_obcy'] = sum(a.get('OperationCount', 0) for a in K if a['Operation'] == 'MailItemsAccessed' and ip(a) == obcy and a['CreationTime'].startswith('2021-04-16'))


def main():
    W = {}
    przegladarka(W)
    m365(W)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
