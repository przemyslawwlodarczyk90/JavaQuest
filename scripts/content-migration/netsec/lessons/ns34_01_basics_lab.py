"""Lab 34/01: łańcuch dowodowy i kolejność ulotności — wykryj zmieniony dowód, lukę w opiece i zły zegar, a potem ułóż oś czasu.

Uruchomienie:  python -I ns34_01_basics_lab.py [--json]
Dowody to małe pliki tworzone w pamięci. Dziennik opieki jest łańcuchem skrótów: każda linia zawiera skrót poprzedniej.
"""
import hashlib, json, sys
from datetime import datetime, timedelta

sys.stdout.reconfigure(encoding='utf-8')
sha = lambda b: hashlib.sha256(b).hexdigest()
T = datetime.fromisoformat


def wpisy():
    """czas UTC, dowód, czynność, od, do, skrót pliku podany przy czynności"""
    pam, dysk, log = b'PAMIEC-LAB' * 4000, b'DYSK-LAB' * 9000, b'06:05 java sh -c id\n' * 30
    P = {'E1 pamięć': pam, 'E2 dysk': dysk, 'E3 logi': log}
    L = [('2026-12-18T08:24', 'E1 pamięć', 'pobranie', 'SRV-WEB1', 'Celina', sha(pam)), ('2026-12-18T08:52', 'E3 logi', 'pobranie', 'SIEM', 'Darek', sha(log)), ('2026-12-18T09:40', 'E2 dysk', 'pobranie', 'SRV-WEB1', 'Celina', sha(dysk)),
         ('2026-12-18T10:05', 'E1 pamięć', 'przekazanie', 'Celina', 'Darek', sha(pam)), ('2026-12-18T10:06', 'E2 dysk', 'przekazanie', 'Celina', 'Darek', sha(dysk)), ('2026-12-18T12:00', 'E3 logi', 'przekazanie', 'Darek', 'sejf', sha(log)),
         ('2026-12-18T13:30', 'E1 pamięć', 'kopia do analizy', 'Darek', 'Darek', sha(pam)), ('2026-12-19T09:15', 'E2 dysk', 'przekazanie', 'sejf', 'Filip', sha(dysk)), ('2026-12-19T11:00', 'E3 logi', 'weryfikacja', 'sejf', 'sejf', sha(log.replace(b'06:05', b'06:25', 1)))]
    return P, L


def lancuch(L):
    pop, w = '0' * 64, []
    for l in L:
        pop = sha((pop + '|' + '|'.join(l)).encode())
        w.append(pop)
    return w


def sprawdz(P, L):
    u, poz = [], {}
    for czas, e, cz, od, do, h in L:
        if h != sha(P[e]):
            u.append([czas[5:16], e, 'skrót inny niż przy pobraniu'])
        if cz in ('przekazanie',) and poz.get(e) != od:
            u.append([czas[5:16], e, 'luka: ostatnio miał(a) ' + poz.get(e, 'nikt') + ', a oddaje ' + od])
        poz[e] = do
    return u


ULOT = [('pamięć RAM i procesy', 'sekundy–minuty'), ('połączenia sieciowe', 'sekundy–minuty'), ('/tmp i tmpfs', 'do restartu'), ('logi lokalne', 'godziny–dni (rotacja)'), ('dysk', 'dni–lata'), ('logi zdalne i kopie', 'według retencji')]
ZD = [('serwer WWW', '2026-12-18T06:04:45', 0, 'udany import ZIP'), ('SRV-WEB1 procesy', '2026-12-18T07:05:12', 60, 'java uruchomiła sh'), ('laptop zgłaszającego', '2026-12-18T07:13:31', 67, 'zauważono wolną stronę'), ('DNS', '2026-12-18T06:13:00', 0, 'pierwszy kontakt z obcą domeną'), ('chmura', '2026-12-18T06:20:04', 0, 'rola użyta z zewnątrz')]


def main():
    P, L = wpisy()
    W = {'uwagi': sprawdz(P, L), 'wpisow': len(L), 'skroty': {k: sha(v)[:16] for k, v in P.items()}, 'ulotnosc': [list(x) for x in ULOT]}
    H = lancuch(L)
    # ktoś po fakcie poprawia jeden wiersz dziennika
    L2 = list(L)
    L2[7] = ('2026-12-19T09:15', 'E2 dysk', 'przekazanie', 'Darek', 'Filip', L[7][5])
    H2 = lancuch(L2)
    W['poprawiony'] = {'uwag': len(sprawdz(P, L2)), 'pierwszy_inny': next(i for i, (a, b) in enumerate(zip(H, H2)) if a != b) + 1, 'innych': sum(a != b for a, b in zip(H, H2))}
    # dopisanie kopii po czasie nie zmienia skrótu pliku, ale zmiana 1 bitu już tak
    b = bytearray(P['E2 dysk'])
    b[50000] ^= 1
    W['jeden_bit'] = sum(x != y for x, y in zip(sha(P['E2 dysk']), sha(bytes(b))))
    sur = sorted((c, z, o) for z, c, p, o in ZD)
    pop = sorted(((T(c) - timedelta(minutes=p)).isoformat(), z, o) for z, c, p, o in ZD)
    W['os_surowa'], W['os_poprawiona'] = [[c[11:], z, o] for c, z, o in sur], [[c[11:], z, o] for c, z, o in pop]
    W['przesuniecia'] = {z: p for z, _, p, _ in ZD if p}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
