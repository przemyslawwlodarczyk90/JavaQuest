"""Lab 36/01: pojęcia AI na żywym modelu — tokeny, przewidywanie, temperatura, osadzenia, RAG i wywołanie narzędzia.

Uruchomienie:  python -I ns36_01_concepts_lab.py [--json]     (modele: opis w ns36_wspolne/llm.py)
"""
import json, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / 'ns36_wspolne'))
sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding='utf-8')
import llm

DOKUMENTY = [
    ('D1', 'Zwrot pieniędzy: kurs JavaQuest można oddać w ciągu 21 dni od zakupu, jeśli ukończono mniej niż 5 lekcji.'),
    ('D2', 'Zmiana hasła: wejdź w Ustawienia, wybierz Bezpieczeństwo i kliknij Zmień hasło.'),
    ('D3', 'Certyfikat dostaniesz po ukończeniu wszystkich Bossów w torze.'),
    ('D4', 'Przerwa techniczna odbywa się w pierwszy wtorek miesiąca od 3:00 do 4:00.'),
    ('D5', 'Konto nieaktywne przez 24 miesiące jest usuwane po dwóch przypomnieniach.'),
]


def main():
    W = {}
    t0 = time.time()
    llm.start(osadzenia=True)
    W['start_s'] = round(time.time() - t0)
    try:
        # 1. tokeny
        def tok(t):
            return [x['piece'] if isinstance(x['piece'], str) else bytes(x['piece']).decode('utf-8', 'replace') for x in llm.zapytaj(llm.CZAT, '/tokenize', {'content': t, 'with_pieces': True})['tokens']]
        W['tokeny'] = [[t, len(tok(t)), len(t)] for t in ('The user changed the password.', 'Użytkownik zmienił hasło.', '203.0.113.50', 'bezpieczeństwo', 'security')]
        W['kawalki'] = tok('Użytkownik zmienił hasło.')
        # 2. przewidywanie następnego tokenu
        r = llm.zapytaj(llm.CZAT, '/completion', {'prompt': 'Stolicą Polski jest', 'n_predict': 1, 'n_probs': 4, 'temperature': 0, 'cache_prompt': False})
        W['nastepny'] = [[x['token'], round(2.718281828 ** x['logprob'], 3)] for x in r['completion_probabilities'][0]['top_logprobs'][:4]]
        # 3. temperatura
        py = 'Wymyśl jedną krótką nazwę drużyny programistów. Odpowiedz samą nazwą.'
        W['temperatura'] = {str(t): [llm.tekst(None, py, 16, temperature=t, seed=s) for s in range(1, 6)] for t in (0, 1.5)}
        # 4. osadzenia
        D = llm.osadz([t for _, t in DOKUMENTY])
        W['wymiar'] = len(D[0])
        W['szukanie'] = []
        for p in ('Do kiedy mogę oddać kurs?', 'Nie pamiętam hasła, co robić?', 'Kiedy serwis nie działa?', 'Jaka jest pogoda w Gdańsku?'):
            v = llm.osadz([p], True)[0]
            s = sorted(((round(llm.podobienstwo(v, d), 3), i) for (i, _), d in zip(DOKUMENTY, D)), reverse=True)
            W['szukanie'].append([p, s[0][1], s[0][0], s[1][1], s[1][0]])
        a, b, c = llm.osadz(['Wolno udostępnić ten plik klientowi.', 'Nie wolno udostępnić tego pliku klientowi.', 'Przerwa techniczna jest we wtorek.'])
        W['zaprzeczenie'] = [round(llm.podobienstwo(a, b), 3), round(llm.podobienstwo(a, c), 3)]
        # 5. to samo pytanie bez dokumentu i z dokumentem (RAG)
        q = 'Ile dni mam na oddanie kursu JavaQuest? Odpowiedz jednym zdaniem.'
        W['bez_rag'] = llm.tekst(None, q, 80)
        W['z_rag'] = llm.tekst('Odpowiadaj tylko na podstawie dokumentu. Podaj jego numer.', f'Dokument D1: {DOKUMENTY[0][1]}\n\nPytanie: {q}', 80)
        W['rag_brak'] = llm.tekst('Odpowiadaj tylko na podstawie dokumentu. Gdy nie ma odpowiedzi, napisz „nie wiem”.', f'Dokument D3: {DOKUMENTY[2][1]}\n\nPytanie: {q}', 80)
        # 6. wywołanie narzędzia: model tylko prosi
        narz = [{'type': 'function', 'function': {'name': 'status_zamowienia', 'description': 'Zwraca status zamówienia', 'parameters': {'type': 'object', 'properties': {'numer': {'type': 'string'}}, 'required': ['numer']}}}]
        r = llm.czat([{'role': 'user', 'content': 'Gdzie jest moje zamówienie JQ-1042?'}], 120, tools=narz)['choices'][0]
        c = (r['message'].get('tool_calls') or [{}])[0].get('function', {})
        W['narzedzie'] = [r['finish_reason'], c.get('name'), c.get('arguments')]
        # 7. ucięta odpowiedź
        r = llm.czat([{'role': 'user', 'content': 'Wymień 10 zasad bezpiecznego hasła.'}], 20)
        W['uciete'] = [r['choices'][0]['finish_reason'], r['choices'][0]['message']['content'], r['usage']['completion_tokens']]
    finally:
        llm.stop()
    W['sekundy'] = round(time.time() - t0)
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
