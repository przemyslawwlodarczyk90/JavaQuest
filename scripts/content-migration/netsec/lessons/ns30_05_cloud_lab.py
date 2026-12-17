"""Lab 30/05: hunt w CloudTrail (AWS) i w Unified Audit Log (Microsoft 365) na publicznych nagraniach Invictus IR.

Uruchomienie:  python -I ns30_05_cloud_lab.py [--json] [--dane katalog]
Dane: aws_dataset (MIT; ćwiczenie narzędziem Stratus Red Team) i o365_dataset (CC BY 4.0; dzierżawa testowa). Razem ok. 1 MB.
Wymaga programu tar z obsługą 7z (Windows 10+ ma go w System32) albo 7z. Nazwy kont są zastępowane.
"""
import collections, csv, ipaddress, json, os, re, shutil, subprocess, sys, tempfile, urllib.request, zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
csv.field_size_limit(10 ** 9)
AWS = 'https://codeload.github.com/invictus-ir/aws_dataset/zip/4667aa9c26330bc3317ed8bd526f4b83cff13602'
UAL = 'https://raw.githubusercontent.com/invictus-ir/o365_dataset/405ce04d339d423c98780498760a6faef13397a2/auditrecords.7z'
C = collections.Counter


def pobierz(url, plik):
    if not plik.exists():
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl-lab'}), timeout=300) as r, open(plik, 'wb') as f:
            shutil.copyfileobj(r, f)
    return plik


def aws(plik):
    E = []
    with zipfile.ZipFile(plik) as z:
        for n in z.namelist():
            if n.endswith('.json'):
                E += json.loads(z.read(n)).get('Records', [])
    E.sort(key=lambda e: e['eventTime'])
    glowny = C(e['userIdentity'].get('arn') for e in E).most_common(1)[0][0]
    kto = lambda e: 'dev' if e['userIdentity'].get('arn') == glowny else (e['userIdentity'].get('arn') or e['userIdentity'].get('invokedBy') or '?').split(':')[-1]
    t = lambda e: e['eventTime'][11:19]
    par = lambda e: e.get('requestParameters') or {}
    W = {'zdarzen': len(E), 'od': E[0]['eventTime'], 'do': E[-1]['eventTime'], 'konto_dev': sum(kto(e) == 'dev' for e in E),
         'terraform': sum('Terraform' in e.get('userAgent', '') for e in E), 'stratus': sum('stratus-red-team' in e.get('userAgent', '') for e in E),
         'regiony': dict(C(e['awsRegion'] for e in E)), 'zapisy': sum(not e.get('readOnly') for e in E), 'bledy': sum('errorCode' in e for e in E)}
    # A1: nowe klucze i hasła do konsoli
    W['a1'] = [[t(e), e['eventName'], kto(e), par(e).get('userName', ''), (par(e).get('policyArn') or '').split('/')[-1]] for e in E if e['eventName'] in ('CreateAccessKey', 'CreateLoginProfile', 'AttachUserPolicy')]
    W['a1_klucze_gdy_tworca_inny'] = sum(e['eventName'] == 'CreateAccessKey' and par(e).get('userName') not in (None, 'dev') for e in E)
    # A2: dane roli EC2 użyte poza instancją — ta sama sesja, różne adresy
    ses = collections.defaultdict(lambda: collections.defaultdict(C))
    for e in E:
        a = e['userIdentity'].get('arn') or ''
        m = re.search(r'/(i-[0-9a-f]{8,})$', a)
        if m:
            ses[m[1]][e['sourceIPAddress']][(e['eventName'], e.get('userAgent', '').split('/')[0] if 'ssm-agent' not in e.get('userAgent', '') else 'amazon-ssm-agent')] += 1
    W['a2'] = {i: {ip: [[*k, v] for k, v in c.items()] for ip, c in x.items()} for i, x in ses.items()}
    W['a2_podejrzane'] = [i for i, x in ses.items() if len(x) > 1]
    # A3: wyłączanie i zawężanie logów
    LOGI = ('StopLogging', 'DeleteTrail', 'PutEventSelectors', 'PutBucketLifecycle', 'DeleteFlowLogs', 'LeaveOrganization')
    W['a3'] = [[t(e), e['eventName'], e.get('errorCode', 'OK'), 'terraform' if 'Terraform' in e.get('userAgent', '') else 'stratus' if 'stratus' in e.get('userAgent', '') else 'inne'] for e in E if e['eventName'] in LOGI]
    W['a3_tylko_udane'] = sum(x[2] == 'OK' for x in W['a3'])
    # A4: udostępnianie na zewnątrz
    UD = ('ModifySnapshotAttribute', 'ModifyImageAttribute', 'ModifyDBSnapshotAttribute', 'AddPermission20150331v2', 'UpdateAssumeRolePolicy')
    moje = E[0]['recipientAccountId']
    W['a4'] = [[t(e), e['eventName'], 'obce konto' if any(x != moje for x in re.findall(r'\b\d{12}\b', json.dumps(par(e)))) else 'wszyscy (*)' if re.search(r'"principal": "\*"|"group": "all"', json.dumps(par(e))) else 'bez obcych'] for e in E if e['eventName'] in UD]
    W['a4_sg'] = [[t(e), par(e).get('fromPort'), par(e).get('cidrIp')] for e in E if e['eventName'] == 'AuthorizeSecurityGroupIngress' and par(e).get('fromPort') == 22]
    # A5: odmowy dostępu jako ślad rozpoznania
    odm = C((kto(e).split('/')[0] if kto(e) == 'dev' else 'rola', e['eventName']) for e in E if re.search('Unauthorized|AccessDenied', e.get('errorCode', '')))
    W['a5'] = [[v, *k] for k, v in odm.most_common()]
    W['przepustowosc'] = sum('Throttling' in e.get('errorCode', '') for e in E)
    W['konsola'] = [[t(e), kto(e) if kto(e) == 'dev' else 'nowe konto', (e.get('responseElements') or {}).get('ConsoleLogin'), (e.get('additionalEventData') or {}).get('MFAUsed')] for e in E if e['eventName'] == 'ConsoleLogin']
    sek = [e for e in E if e['eventName'] == 'GetSecretValue']
    W['sekrety'] = [len(sek), len({par(e).get('secretId') for e in sek}), t(sek[0]), t(sek[-1])] if sek else []
    return W


def ual(plik, kat):
    prog = r'C:\Windows\System32\tar.exe' if os.name == 'nt' else shutil.which('bsdtar') or shutil.which('7z') or 'tar'
    subprocess.run([prog, 'x', str(plik), '-o' + str(kat)] if prog.endswith('7z') else [prog, '-xf', str(plik), '-C', str(kat)], check=True)
    A, zle = [], 0
    with open(next(kat.glob('*.csv')), encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            try:
                a = json.loads(r['AuditData'])
            except ValueError:
                try:
                    a = json.loads(r['_raw'])
                    a = json.loads(a['AuditData']) if isinstance(a.get('AuditData'), str) else a
                except ValueError:
                    zle += 1
                    continue
            A.append(a)
    nazwy = {}
    kto = lambda u: nazwy.setdefault((u or '?').lower(), 'konto-%02d' % (len(nazwy) + 1))
    A.sort(key=lambda a: a['CreationTime'])
    W = {'zdarzen': len(A), 'nieczytelne': zle, 'od': A[0]['CreationTime'], 'do': A[-1]['CreationTime'], 'systemowe': sum((a.get('UserId') or '').startswith('NT AUTHORITY') for a in A)}
    # B1: zgody OAuth
    GRO = {'Mail.Read', 'Mail.ReadWrite', 'Mail.Send', 'Files.Read.All', 'Files.ReadWrite.All', 'Contacts.Read', 'offline_access'}
    zg = []
    for a in A:
        if a['Operation'].startswith('Consent to application'):
            m = {x['Name']: str(x.get('NewValue')) for x in a.get('ModifiedProperties') or []}
            zak = set(re.findall(r'[A-Za-z]+(?:\.[A-Za-z]+)+|offline_access', ' '.join(re.findall(r'Scope: ([^\]]*)', m.get('ConsentAction.Permissions', '')))))
            zg.append((a['CreationTime'], [t['ID'] for t in a.get('Target', [])][3], kto(a['UserId']), zak, m.get('ConsentContext.OnBehalfOfAll')))
    app = collections.defaultdict(lambda: [set(), set(), 0, None])
    for cz, ap, u, zak, wsz in zg:
        x = app[ap]
        x[0].add(u), x[1].update(zak)
        x[2] += 1
        x[3] = x[3] or cz
    W['b1_zgody'] = len(zg)
    W['b1'] = sorted([[ap, len(x[0]), x[2], sorted(x[1] & GRO), x[3]] for ap, x in app.items()], key=lambda r: -len(r[3]))
    W['b1_sekrety_aplikacji'] = sum('Certificates and secrets' in a['Operation'] for a in A)
    # B2: logowania
    ip = lambda a: re.sub(r'^\[?([0-9a-fA-F.:]+?)\]?(:\d+)?$', r'\1', a.get('ClientIP') or a.get('ActorIpAddress') or '')
    zl, ok = collections.defaultdict(list), collections.defaultdict(list)
    for a in A:
        if a['Operation'] in ('UserLoginFailed', 'UserLoggedIn'):
            (zl if a['Operation'] == 'UserLoginFailed' else ok)[ip(a)].append((a['CreationTime'], kto(a['UserId']), a.get('LogonError') or ''))
    W['b2_nieudane'], W['b2_udane'] = sum(map(len, zl.values())), sum(map(len, ok.values()))
    W['b2_bledy'] = C(x[2] for v in zl.values() for x in v).most_common(8)
    adr = {}
    W['b2'] = sorted([[adr.setdefault(i, 'adres-%d' % (len(adr) + 1)), len(v), len({x[1] for x in v}), len(ok.get(i, [])), len({x[1] for x in ok.get(i, [])}), v[0][0], v[-1][0]] for i, v in zl.items()], key=lambda r: -r[2])[:8]
    # B3: reguły i uprawnienia skrzynek
    W['b3_operacje'] = {k: v for k, v in C(a['Operation'] for a in A).items() if re.search(r'InboxRule|MailboxPermission|ModifyFolderPermissions|RecipientPermission|Set-Mailbox$', k)}
    W['b3_setmailbox_ludzie'] = sum(a['Operation'] == 'Set-Mailbox' and not (a.get('UserId') or '').startswith('NT AUTH') for a in A)
    par = lambda a: {p['Name']: p.get('Value') for p in (a.get('Parameters') or []) if isinstance(p, dict)}
    W['b3_przekierowania'] = [[a['CreationTime'], a['Operation'], [k for k in par(a) if re.search('Forward|Redirect|Delete|MoveTo', k)]] for a in A if any(re.search('Forward|Redirect', k) and v not in ('', 'False', None) for k, v in par(a).items())]
    W['b3_uprawnienia_ludzie'] = sum(a['Operation'] == 'Add-MailboxPermission' and not (a.get('UserId') or '').startswith('NT AUTH') for a in A)
    W['role'] = sum(a['Operation'].startswith('Add member to role') for a in A)
    return W


def main():
    kat = Path(tempfile.mkdtemp(prefix='ns3005_', dir=os.environ.get('LAB_TMP')))
    d = Path(sys.argv[sys.argv.index('--dane') + 1]) if '--dane' in sys.argv else kat
    try:
        (kat / 'u').mkdir()
        W = {'aws': aws(pobierz(AWS, d / 'aws.zip')), 'm365': ual(pobierz(UAL, d / 'ual.7z'), kat / 'u')}
    finally:
        shutil.rmtree(kat, ignore_errors=True)
    if '--json' in sys.argv:
        print(json.dumps(W, ensure_ascii=False))
    else:
        for c, x in W.items():
            for k, v in x.items():
                print(c, k, json.dumps(v, ensure_ascii=False))


if __name__ == '__main__':
    main()
