"""Lab 39/06: przegląd kont VPN oraz rachunek decyzji „zatrzymać produkcję czy działać dalej”.

Uruchomienie:  python -I ns39_06_colonial_lab.py [--json]
Konta i koszty są wymyślone. Liczby w polu „publiczne” pochodzą z zeznania szefa firmy w Senacie USA i komunikatu
Departamentu Sprawiedliwości z czerwca 2021 r.
"""
import json, random, sys

sys.stdout.reconfigure(encoding='utf-8')


def konta():
    los, k = random.Random(3906), []
    for i in range(240):
        k.append({'id': f'vpn{i:03d}', 'mfa': True, 'dni': los.randint(0, 40), 'pracuje': True, 'wlasciciel': True, 'wyciek': False})
    for i in los.sample(range(240), 22):
        k[i]['dni'] = los.randint(120, 900)                   # dawno nieużywane
    for i in los.sample(range(240), 9):
        k[i]['mfa'] = False                                    # wyjątki „tymczasowe”
    for i in los.sample(range(240), 11):
        k[i]['pracuje'] = False
    for i in los.sample(range(240), 5):
        k[i]['wlasciciel'] = False
    for i in los.sample(range(240), 14):
        k[i]['wyciek'] = True
    k[77] |= {'mfa': False, 'dni': 410, 'wlasciciel': False, 'wyciek': True}        # stary profil, jak w przypadku Colonial
    return k


def przeglad(k):
    w = {'razem': len(k), 'bez MFA': [x for x in k if not x['mfa']], 'nieużywane ponad 90 dni': [x for x in k if x['dni'] > 90], 'osoba już nie pracuje': [x for x in k if not x['pracuje']],
         'bez właściciela': [x for x in k if not x['wlasciciel']], 'hasło w wyciekach': [x for x in k if x['wyciek']]}
    W = {n: len(v) if isinstance(v, list) else v for n, v in w.items()}
    W['do wyłączenia dziś'] = len({x['id'] for n in ('nieużywane ponad 90 dni', 'osoba już nie pracuje', 'bez właściciela') for x in w[n]})
    W['wejście samym hasłem z wycieku'] = sorted(x['id'] for x in k if x['wyciek'] and not x['mfa'])
    return W


def decyzja(p, dni_pauzy=2, pauza=4.0, awaria=60.0, dni_awarii=0):
    """koszt w mln zł: zatrzymanie = pewny koszt; praca dalej = p * koszt niekontrolowanej awarii"""
    return round(dni_pauzy * pauza, 1), round(p * awaria, 1)


def main():
    W = {'publiczne': {'okup_btc': 75, 'odzyskane_btc': 63.7, 'odzyskane_proc': round(63.7 / 75 * 100), 'warte_mln_usd': [4.4, 2.3]},
         'przeglad': przeglad(konta()),
         'decyzja': {f'{int(p * 100)}%': decyzja(p) for p in (0.02, 0.05, 0.10, 0.20, 0.40)},
         'prog_proc': round(2 * 4.0 / 60 * 100, 1),
         'oddzielone': {'pauza na sprawdzenie, dni': 0.5, 'koszt': decyzja(0.02, 0.5)}}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
