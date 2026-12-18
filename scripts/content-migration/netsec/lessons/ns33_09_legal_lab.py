"""Lab 33/09: cztery incydenty i zegary zgłoszeń — KSC, RODO, DORA i CRA.

Uruchomienie:  python -I ns33_09_legal_lab.py [--json]
Uproszczony kalkulator do nauki, stan prawny sprawdzony 18.12.2026 w tekstach: Dz.U. 2026 poz. 252 (art. 11 ust. 1 pkt 4–4c, art. 33), RODO art. 33–34,
rozporządzenie delegowane (UE) 2025/301 art. 5, rozporządzenie (UE) 2024/2847 art. 14. Nie jest poradą prawną i nie rozstrzyga, czy dany podmiot podlega przepisom.
"""
import calendar, json, sys
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding='utf-8')
CET = timezone(timedelta(hours=1))
T = lambda s: datetime.fromisoformat(s).replace(tzinfo=CET)


def miesiac(t):
    r, m = (t.year, t.month + 1) if t.month < 12 else (t.year + 1, 1)
    return t.replace(year=r, month=m, day=min(t.day, calendar.monthrange(r, m)[1]))


def ksc(x):
    """Zegar 24/72 h od wykrycia; sprawozdanie końcowe w miesiąc od zgłoszenia 72-godzinnego (tu: złożonego w terminie)."""
    w = x['wykryto']
    z72 = w + timedelta(hours=72)
    return [('KSC', 'wczesne ostrzeżenie', w + timedelta(hours=24)), ('KSC', 'zgłoszenie incydentu', z72), ('KSC', 'sprawozdanie końcowe', miesiac(z72))]


def rodo(x):
    return [('RODO', 'zgłoszenie do Prezesa UODO', x['naruszenie'] + timedelta(hours=72))] + ([('RODO', 'zawiadomienie osób', None)] if x.get('wysokie_ryzyko') else [])


def dora(x):
    """4 h od klasyfikacji, lecz nie później niż 24 h od dowiedzenia się; przy późniejszej klasyfikacji 4 h od niej."""
    k, w = x['klasyfikacja'], x['wykryto']
    a = k + timedelta(hours=4)
    if k <= w + timedelta(hours=24):
        a = min(a, w + timedelta(hours=24))
    b = a + timedelta(hours=72)
    return [('DORA', 'powiadomienie wstępne', a), ('DORA', 'sprawozdanie śródokresowe', b), ('DORA', 'sprawozdanie końcowe', miesiac(b))]


def cra(x):
    w = x['wykryto']
    r = [('CRA', 'wczesne ostrzeżenie', w + timedelta(hours=24)), ('CRA', 'zgłoszenie podatności', w + timedelta(hours=72))]
    return r + [('CRA', 'sprawozdanie końcowe', x['poprawka'] + timedelta(days=14))]


SC = [
    {'id': 'A', 'opis': 'Szpital, podmiot kluczowy: ransomware zatrzymał rejestrację, pacjenci bez dostępu do danych', 'wykryto': T('2027-05-14T22:30'), 'naruszenie': T('2027-05-15T06:00'), 'wysokie_ryzyko': True, 'rezimy': [ksc, rodo]},
    {'id': 'B', 'opis': 'Sklep 12 osób: pracownik wysłał listę 40 klientów do złej osoby', 'wykryto': T('2026-12-17T10:00'), 'naruszenie': T('2026-12-17T11:30'), 'rezimy': [rodo]},
    {'id': 'C', 'opis': 'Instytucja płatnicza: awaria dostawcy zatrzymała płatności, bez wycieku', 'wykryto': T('2026-12-16T08:00'), 'klasyfikacja': T('2026-12-16T13:00'), 'rezimy': [dora]},
    {'id': 'D', 'opis': 'Producent programu: aktywnie wykorzystywana podatność w sprzedawanej bibliotece', 'wykryto': T('2026-12-15T16:45'), 'poprawka': T('2026-12-19T12:00'), 'rezimy': [cra]}]


def main():
    W = {'scenariusze': []}
    for s in SC:
        t = sorted((z for f in s['rezimy'] for z in f(s)), key=lambda z: (z[2] is None, z[2] or T('2100-01-01')))
        W['scenariusze'].append({'id': s['id'], 'opis': s['opis'], 'wykryto': s['wykryto'].strftime('%d.%m.%Y %H:%M'), 'terminy': [[r, n, d.strftime('%d.%m.%Y %H:%M') if d else 'bez zbędnej zwłoki'] for r, n, d in t]})
    # ta sama instytucja: klasyfikacja po 22 h i po 30 h
    w = T('2026-12-16T08:00')
    W['dora_warianty'] = [[h, dora({'wykryto': w, 'klasyfikacja': w + timedelta(hours=h)})[0][2].strftime('%d.%m %H:%M'), round((dora({'wykryto': w, 'klasyfikacja': w + timedelta(hours=h)})[0][2] - w).total_seconds() / 3600, 1)] for h in (5, 22, 30)]
    # typowy błąd: zegar RODO od pierwszego alertu albo od końca śledztwa
    a, st, kon = T('2027-05-14T22:30'), T('2027-05-15T06:00'), T('2027-05-21T15:00')
    W['rodo_zegar'] = [[n, (x + timedelta(hours=72)).strftime('%d.%m %H:%M')] for n, x in (('od pierwszego alertu', a), ('od stwierdzenia naruszenia', st), ('od końca śledztwa', kon))]
    W['dzien_tygodnia'] = {x['id']: ['pn', 'wt', 'śr', 'czw', 'pt', 'sob', 'nd'][x['wykryto'].weekday()] for x in SC}
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
