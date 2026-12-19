"""Lab 38/09: audyt wewnętrzny procesu zmian — trzy źródła, dobór próbki i czas wykrycia.

Uruchomienie:  python -I ns38_09_audit_lab.py [--json]
Tworzy w pamięci (SQLite) rok pracy zmyślonej firmy: zgłoszenia, zmiany w Git i wdrożenia. Stałe ziarno, powtarzalny wynik.
"""
import json, random, sqlite3, sys
from datetime import date, timedelta
from math import comb

sys.stdout.reconfigure(encoding='utf-8')
KONIEC = date(2026, 11, 30)
GRUPY = {'zwykła': (200, 2), 'baza danych': (30, 3), 'awaryjna': (10, 4)}        # ile zmian, ile bez przeglądu


def dane():
    los, db = random.Random(3809), sqlite3.connect(':memory:')
    db.executescript('''create table zgloszenie(id text primary key, rodzaj text, zgoda text);
      create table zmiana(commit_id text primary key, zgl text, autor text, przeglad text);
      create table wdrozenie(id integer primary key, commit_id text, dzien text, kto text);''')
    lista = [(g, i < zle) for g, (n, zle) in GRUPY.items() for i in range(n)]
    los.shuffle(lista)
    dni = sorted(los.randrange(1, 365) for _ in lista)
    for k, ((g, zla), d) in enumerate(zip(lista, dni), 1):
        a, b = los.sample(['Bartek', 'Celina', 'Darek'], 2)
        db.execute('insert into zgloszenie values(?,?,?)', (f'Z{k}', g, 'Ewa'))
        db.execute('insert into zmiana values(?,?,?,?)', (f'c{k}', f'Z{k}', a, None if zla else b))
        db.execute('insert into wdrozenie(commit_id,dzien,kto) values(?,?,?)', (f'c{k}', (KONIEC - timedelta(365 - d)).isoformat(), 'automat'))
    for j, d in enumerate((40, 171, 300), 1):                # ręczne wdrożenia: nie ma ich w Git ani w zgłoszeniach
        db.execute('insert into wdrozenie(commit_id,dzien,kto) values(?,?,?)', (f'r{j}', (KONIEC - timedelta(365 - d)).isoformat(), 'admin'))
    db.execute("delete from wdrozenie where commit_id in ('c11','c90')")        # zatwierdzone, ale niewdrożone
    return db


def pudlo(n, zle, k):
    """szansa, że k losowych zmian z n nie zawiera żadnej z `zle`"""
    return comb(n - zle, k) / comb(n, k) if k <= n - zle else 0.0


def main():
    db, W = dane(), {}
    j = lambda q: db.execute(q).fetchone()[0]
    W['liczby'] = {t: j(f'select count(*) from {t}') for t in ('zgloszenie', 'zmiana', 'wdrozenie')}
    W['wdrozenia_bez_zmiany'] = [r[0] for r in db.execute('select w.commit_id from wdrozenie w left join zmiana z using(commit_id) where z.commit_id is null order by 1')]
    W['zmiany_bez_wdrozenia'] = [r[0] for r in db.execute('select z.commit_id from zmiana z left join wdrozenie w using(commit_id) where w.commit_id is null order by 1')]
    W['grupy'] = [list(r) for r in db.execute('select rodzaj, count(*), sum(przeglad is null) from zmiana join zgloszenie on id=zgl group by 1 order by 2 desc')]
    n, zle = sum(g[1] for g in W['grupy']), sum(g[2] for g in W['grupy'])
    W['losowa25'] = {'spodziewane': round(25 * zle / n, 2), 'pudlo_awaryjne': round(100 * pudlo(n, 4, 25), 1)}
    W['warstwy25'] = {'podzial': {'zwykła': 5, 'baza danych': 10, 'awaryjna': 10}, 'spodziewane': round(5 * 2 / 200 + 10 * 3 / 30 + 10 * 4 / 10, 2), 'pudlo_awaryjne': 0.0}
    # ile dni czeka odstępstwo na odkrycie
    dni = [date.fromisoformat(r[0]) for r in db.execute('select dzien from zmiana join wdrozenie using(commit_id) where przeglad is null')]
    rocznie = [(KONIEC - d).days for d in dni]
    W['czas'] = {'odstepstw': len(dni), 'audyt_roczny_srednio': round(sum(rocznie) / len(rocznie)), 'audyt_roczny_max': max(rocznie), 'codziennie_max': 1}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
