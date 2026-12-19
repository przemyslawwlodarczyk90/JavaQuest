"""Lab 39/09: porównanie konfiguracji sześciu urządzeń brzegowych z zatwierdzonym wzorcem i statystyka katalogu KEV.

Uruchomienie:  python -I ns39_09_edge_lab.py [--json]
Od nowa KEV:   LAB_KEV=known_exploited_vulnerabilities.json python -I ns39_09_edge_lab.py --zapisz
Konfiguracje są wymyślone, w stylu Cisco IOS. Ślady pochodzą z publicznego ostrzeżenia CISA AA25-239A.
"""
import json, os, pathlib, re, sys

sys.stdout.reconfigure(encoding='utf-8')
DANE = pathlib.Path(__file__).with_name('ns39_09_edge_lab') / 'kev.json'
SIECIOWE = {'Cisco', 'Fortinet', 'Ivanti', 'Palo Alto Networks', 'Citrix', 'SonicWall', 'Juniper', 'F5', 'Zyxel', 'D-Link', 'NETGEAR', 'DrayTek', 'MikroTik', 'Sophos', 'Check Point', 'WatchGuard', 'Array Networks', 'Barracuda Networks', 'TP-Link', 'ASUS'}
WZOR = ['service password-encryption', 'username siec privilege 15 secret 9 $9$x', 'no ip http server', 'no ip http secure-server', 'no vstack', 'logging host 10.0.9.5', 'tacacs server AAA1 address ipv4 10.0.9.10',
        'snmp-server group NADZOR v3 priv', 'ip ssh version 2', 'access-list 10 permit 10.0.9.0 0.0.0.255', 'line vty 0 4 access-class 10 in']
ZMIANY = {'r-brzeg-1': ([], []), 'r-brzeg-2': (['access-list 10 permit 203.0.113.44'], []), 'r-oddzial-1': (['interface Tunnel7 tunnel destination 203.0.113.60'], ['logging host 10.0.9.5']),
          'r-oddzial-2': (['ip http secure-server', 'username cisco privilege 15 password 7 0822455D0A16'], ['no ip http secure-server']),
          'sw-rdzen': (['monitor session 1 source interface Gi1/0/1', 'monitor session 1 destination remote vlan 900'], []),
          'r-magazyn': (['ip ssh port 22122 rotary 1', 'tacacs server AAA1 address ipv4 203.0.113.60', 'snmp-server community public RW'], ['tacacs server AAA1 address ipv4 10.0.9.10'])}
REGULY = [(r'^access-list \d+ permit (?!10\.)', 'obcy adres na liście dostępu'), (r'^interface Tunnel', 'nowy tunel'), (r'^no logging|^-logging host', 'logi nie wychodzą z urządzenia'), (r'^ip http (secure-)?server', 'włączony panel WWW'),
          (r'^username .* password 7', 'słabo zapisane hasło'), (r'^username (?!siec)', 'nowe konto administratora'), (r'^monitor session', 'kopiowanie ruchu'), (r'^ip ssh port', 'SSH na innym porcie'),
          (r'^tacacs server .* (?!10\.)\d+\.\d+\.\d+\.\d+$', 'logowanie przez obcy serwer'), (r'^snmp-server community', 'SNMP ze zwykłym hasłem')]


def badaj(dodane, usuniete):
    w = []
    for x in dodane + ['-' + u for u in usuniete]:
        w += [opis for r, opis in REGULY if re.search(r, x) and opis not in w]
    return w


def main():
    if os.environ.get('LAB_KEV') and '--zapisz' in sys.argv:
        k = json.load(open(os.environ['LAB_KEV'], encoding='utf-8'))
        lata = {}
        for x in k['vulnerabilities']:
            r = lata.setdefault(x['dateAdded'][:4], [0, 0])
            r[0] += 1
            r[1] += x['vendorProject'].strip() in SIECIOWE
        DANE.write_text(json.dumps({'wersja': k['catalogVersion'], 'razem': len(k['vulnerabilities']), 'lata': lata}, ensure_ascii=False) + '\n', encoding='utf-8')
    W = {'wzor': len(WZOR), 'urzadzenia': {}, 'kev': json.loads(DANE.read_text(encoding='utf-8'))}
    for n, (dod, usu) in ZMIANY.items():
        teraz = [x for x in WZOR if x not in usu] + dod
        a, b = [x for x in teraz if x not in WZOR], [x for x in WZOR if x not in teraz]
        W['urzadzenia'][n] = {'roznic': len(a) + len(b), 'ustalenia': badaj(a, b)}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
