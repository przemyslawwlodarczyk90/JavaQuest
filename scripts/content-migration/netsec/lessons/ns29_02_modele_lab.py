"""Lab 29/02: Diamond Model, Kill Chain, Pyramid of Pain i ACH na faktach z raportu CERT Polska.

Uruchomienie:  python -I ns29_02_modele_lab.py [--json]     (bez sieci i bez Dockera)
Źródła (R = raport z 30.01.2026, U = uzupełnienie):
  https://cert.pl/uploads/docs/CERT_Polska_Raport_Incydent_Sektor_Energii_2025.pdf
  https://cert.pl/uploads/docs/CERT_Polska_Uzupelnienie_Raportu_Incydent_Sektor_Energii_2025.pdf
Fakty i strony pochodzą z raportów. Oceny w macierzy ACH są naszą oceną dydaktyczną.
"""
import collections, json, sys
from datetime import date, datetime

sys.stdout.reconfigure(encoding='utf-8')

# Zdarzenie Diamond: data, ofiara, zdolności, infrastruktura, faza Kill Chain, strona
Z = [
    ('2025-03', 'elektrociepłownia 1', ['RDP', 'PsExec', 'nircmd'], ['FortiGate na brzegu sieci'], 'działania', 'R12-13'),
    ('2025-07', 'elektrociepłownia 1', ['Rubeus', 'zrzut ntds.dit'], [], 'działania', 'R13'),
    ('2025-12', 'elektrociepłownia 1', ['konta VPN bez MFA'], ['FortiGate na brzegu sieci', 'Tor', '185.200.177.10'], 'dostarczenie', 'R14, R39'),
    ('2025-12', 'elektrociepłownia 1', ['rsocx', 'Impacket'], ['31.172.71.5'], 'sterowanie (C2)', 'R15, R18'),
    ('2025-12-29', 'elektrociepłownia 1', ['DynoWiper', 'skrypt GPO'], ['FortiGate na brzegu sieci'], 'działania', 'R19-20'),
    ('2025-12-08', 'farmy OZE', ['konta VPN bez MFA', 'Impacket', 'hasła domyślne'], ['FortiGate na brzegu sieci'], 'dostarczenie', 'R7-10'),
    ('2025-12-29', 'farmy OZE', ['DynoWiper', 'hasła domyślne'], ['FortiGate na brzegu sieci'], 'działania', 'R7-11'),
    ('2025-12', 'firma produkcyjna', ['opublikowana konfiguracja FortiGate', 'Impacket'], ['FortiGate na brzegu sieci', 'kanał Slack'], 'instalacja', 'R22-25'),
    ('2025-12-29', 'firma produkcyjna', ['LazyWiper', 'skrypt GPO'], [], 'działania', 'R25, R34'),
    ('2025-12-18', 'elektrociepłownia 2', ['hasła domyślne', 'tunel SSH'], ['FortiGate na brzegu sieci', 'prywatny APN'], 'dostarczenie', 'U7-9'),
    ('2025-12-29', 'elektrociepłownia 2', ['zmiana trybu PLC na STOP'], ['prywatny APN'], 'działania', 'U11-12'),
]

# Pyramid of Pain: co podaje raport (R38-42)
PIRAMIDA = [
    ('hashe', 8, 'ponowna kompilacja'),
    ('adresy IP', 9, 'inny przejęty serwer'),
    ('domeny', 0, 'nowa rejestracja'),
    ('ślady na hoście', 5, 'zmiana nazwy w skrypcie'),
    ('narzędzia', 9, 'inny program, test od nowa'),
    ('TTP (Enterprise)', None, 'zmiana sposobu pracy'),
]
TTP = '''T1133 T1078.003 T1053.005 T1569.002 T1053 T1134 T1484.001 T1222 T1562.013 T1070.004 T1003 T1558 T1087 T1083 T1680 T1046
T1135 T1057 T1018 T1016 T1049 T1033 T1021 T1602.002 T1665 T1105 T1090 T1219.002 T1567 T1567.004 T1485 T1561.002 T1490 T1529'''.split()

# ACH: elektrociepłownia 2. I = niezgodny, C = zgodny, N = nie rozróżnia
HIPOTEZY = ['błąd podwykonawcy', 'sterownik wystawiony do Internetu', 'wejście przez prywatny APN']
DOWODY = [
    ('na obiekcie trwały prace utrzymaniowe', 'CNN', 'U5'),
    ('turbina i stacja uzdatniania wody stanęły około 7:00', 'CCC', 'U5'),
    ('tego samego dnia zaatakowano inne obiekty energetyki', 'ICC', 'U5'),
    ('sterowniki przełączone w STOP i zabezpieczone hasłem', 'ICC', 'U11'),
    ('10 urządzeń Moxa z adresem np. 127.0.0.1 i nowym hasłem', 'ICC', 'U12'),
    ('urządzenia nie widać w analizie polskiej adresacji w tym okresie', 'NIC', 'U6'),
    ('logi operatora komórkowego: skan APN od 18 grudnia', 'IIC', 'U9'),
    ('zgodność czasów w logach APN i sieci elektrociepłowni', 'IIC', 'U9'),
]


def ach(dowody):
    return [sum(o[i] == 'I' for _, o, _ in dowody) for i in range(len(HIPOTEZY))]


def main():
    R = {'zdarzen': len(Z), 'ofiary': sorted({z[1] for z in Z})}
    gdzie = collections.defaultdict(set)
    for _, ofiara, zdol, infra, _, _ in Z:
        for c in zdol + infra:
            gdzie[c].add(ofiara)
    R['pivoty'] = sorted(([k, sorted(v)] for k, v in gdzie.items() if len(v) > 1), key=lambda x: (-len(x[1]), x[0]))
    R['bez_pivotu'] = sorted(k for k, v in gdzie.items() if len(v) == 1)
    R['fazy'] = dict(collections.Counter(z[4] for z in Z))

    a, b = datetime(2025, 12, 29, 13, 17, 6), datetime(2025, 12, 29, 14, 10, 7)
    R['kompilacje_min'] = round((b - a).total_seconds() / 60)
    R['okna'] = {'elektrociepłownia 2: od skanu APN do ataku': (date(2025, 12, 29) - date(2025, 12, 18)).days,
                 'farmy: od zmiany HMI do ataku': (date(2025, 12, 29) - date(2025, 12, 8)).days,
                 'elektrociepłownia 1: od marca do ataku (co najmniej)': (date(2025, 12, 29) - date(2025, 3, 31)).days}
    R['piramida'] = [[n, len(TTP) if k is None else k, z] for n, k, z in PIRAMIDA]

    R['hipotezy'] = HIPOTEZY
    R['dowody'] = DOWODY
    R['ach'] = ach(DOWODY)
    R['ach_start'] = ach(DOWODY[:2])
    R['czulosc'] = [[d[0], ach(DOWODY[:i] + DOWODY[i + 1:])] for i, d in enumerate(DOWODY)]
    R['bez_logow_operatora'] = ach([d for d in DOWODY if d[2] not in ('U9', 'U6')])
    R['zgodne_licznik'] = [sum(o[i] == 'C' for _, o, _ in DOWODY[:5]) for i in range(3)]
    print(json.dumps(R, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
