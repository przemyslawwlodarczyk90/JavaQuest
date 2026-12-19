"""Lab 40/10: dopasowanie doświadczenia Java developera do siedmiu ról i najkrótsza luka do nadrobienia.

Uruchomienie:  python -I ns40_10_kariera_lab.py [--json]
Poziomy 0–5 są przykładem zbudowanym z opisów ról (ENISA ECSF, NICE) i zadań z tego kursu. To nie jest statystyka ogłoszeń.
Zmień słownik JA i uruchom ponownie.
"""
import json, sys

sys.stdout.reconfigure(encoding='utf-8')
UM = ['kod i przegląd kodu', 'CI/CD i kontenery', 'chmura', 'sieci', 'Windows i Linux', 'logi i SIEM', 'reagowanie', 'ryzyko i rozmowa z biznesem']
#        kod CI chm siec sys logi reag ryz
ROLE = {'AppSec engineer': [4, 3, 2, 2, 2, 1, 1, 3], 'DevSecOps engineer': [3, 4, 4, 2, 3, 2, 1, 2], 'Detection engineer': [3, 2, 2, 3, 3, 4, 3, 1], 'Analityk SOC L1': [0, 0, 1, 3, 3, 3, 2, 2],
        'Incident responder': [2, 1, 2, 3, 4, 4, 4, 3], 'Cloud security engineer': [2, 4, 5, 3, 3, 3, 2, 2], 'Security architect': [3, 3, 4, 4, 3, 2, 2, 5]}
GODZ = 35                                                      # przyjęte godziny nauki na jeden poziom jednej umiejętności
JA = {'Java, 5 lat pracy': [5, 3, 2, 1, 2, 2, 0, 1], 'ten sam developer po tym kursie': [5, 4, 3, 4, 3, 3, 3, 2], 'osoba bez pracy w IT': [0, 0, 0, 0, 1, 0, 0, 1]}


def luka(ja, rola):
    b = {u: r - j for u, j, r in zip(UM, ja, rola) if r > j}
    return {'poziomow': sum(b.values()), 'godzin': sum(b.values()) * GODZ, 'spelnione_proc': round(100 * sum(min(j, r) for j, r in zip(ja, rola)) / sum(rola)), 'najwieksza': max(b, key=b.get) if b else '-'}


def main():
    W = {'role': {o: {n: luka(j, r) for n, r in ROLE.items()} for o, j in JA.items()}}
    W['kolejnosc'] = {o: sorted(x, key=lambda n: (x[n]['godzin'], -x[n]['spelnione_proc'], n)) for o, x in W['role'].items()}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
