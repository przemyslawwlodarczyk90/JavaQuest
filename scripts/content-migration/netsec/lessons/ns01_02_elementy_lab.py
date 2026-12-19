"""Lab 01/02: co robi host, switch i router z jednym pakietem — symulacja na zwykłych tabelach.

Uruchomienie:  python -I ns01_02_elementy_lab.py [--json]
Adresy MAC i IP są wymyślone. Program niczego nie wysyła do sieci.
"""
import ipaddress, json, sys

sys.stdout.reconfigure(encoding='utf-8')
HOST = {'ip': '192.168.1.23/24', 'brama': '192.168.1.1', 'mac': '02:00:00:00:00:23'}
MAC = {'192.168.1.1': '02:00:00:00:00:01', '192.168.1.40': '02:00:00:00:00:40', '192.168.1.23': '02:00:00:00:00:23'}


def nastepny(cel):
    lokalny = ipaddress.ip_address(cel) in ipaddress.ip_interface(HOST['ip']).network
    krok = cel if lokalny else HOST['brama']
    return {'cel': cel, 'lokalny': lokalny, 'nastepny_krok': krok, 'mac_celu': MAC.get(krok, 'ARP bez odpowiedzi')}


def przelacznik(ramki, porty=4):
    """uczy się adresu nadawcy; nieznany cel i rozgłoszenie idą na wszystkie pozostałe porty"""
    tab, w = {}, []
    for port, src, dst in ramki:
        tab[src] = port
        wyj = [tab[dst]] if dst in tab and dst != 'ff:ff:ff:ff:ff:ff' else [p for p in range(1, porty + 1) if p != port]
        w.append({'wejscie': port, 'wyjscia': [p for p in wyj if p != port], 'zna_adresow': len(tab)})
    return w


def router(pakiet, mac_routera, mac_dalej):
    """adresy IP zostają, adresy MAC się zmieniają, TTL maleje"""
    if pakiet['ttl'] <= 1:
        return {'wynik': 'odrzucony', 'komunikat': 'ICMP Time Exceeded'}
    return pakiet | {'src_mac': mac_routera, 'dst_mac': mac_dalej, 'ttl': pakiet['ttl'] - 1}


def main():
    pc, dr, r = HOST['mac'], MAC['192.168.1.40'], MAC['192.168.1.1']
    p = {'src_ip': '192.168.1.23', 'dst_ip': '203.0.113.10', 'src_mac': pc, 'dst_mac': r, 'ttl': 64}
    W = {'decyzje': [nastepny(c) for c in ('192.168.1.40', '203.0.113.10', '192.168.2.40', '192.168.1.99')],
         'switch': przelacznik([(1, pc, 'ff:ff:ff:ff:ff:ff'), (2, dr, pc), (1, pc, dr), (1, pc, r), (3, r, pc), (1, pc, r)]),
         'przed_routerem': p, 'za_routerem': router(p, '02:00:00:00:01:01', '02:00:00:00:01:02'), 'ttl_1': router(p | {'ttl': 1}, '', '')}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
