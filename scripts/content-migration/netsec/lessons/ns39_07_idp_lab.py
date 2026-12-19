"""Lab 39/07: ile sekretów zostaje w pliku HAR po czyszczeniu i co zatrzymuje skradzioną sesję.

Uruchomienie:  python -I ns39_07_idp_lab.py [--json]
Plik HAR powstaje z wymyślonego logowania. Wszystkie „sekrety” to losowe napisy z przedrostkiem SEKRET.
"""
import json, re, sys

sys.stdout.reconfigure(encoding='utf-8')


def har():
    n = 0

    def s():
        nonlocal n
        n += 1
        return f'SEKRET{n:02d}abcdef0123456789'
    def w(url, zap=(), odp=(), cialo='', tresc=''):
        return {'request': {'method': 'POST' if cialo else 'GET', 'url': url, 'headers': [{'name': a, 'value': b} for a, b in zap], 'postData': {'text': cialo}},
                'response': {'headers': [{'name': a, 'value': b} for a, b in odp], 'content': {'text': tresc}}}
    sid, jwt, kod = s(), s(), s()
    e = [w('https://idp.example/login', cialo=f'login=ala&password={s()}', odp=[('Set-Cookie', f'sid={sid}; Secure; HttpOnly')]),
         w('https://idp.example/saml', [('Cookie', f'sid={sid}')], tresc=f'<input name="SAMLResponse" value="{s()}">'),
         w(f'https://app.example/callback?code={kod}&state=1', [('Cookie', f'sid={sid}')]),
         w('https://app.example/token', cialo=f'grant_type=refresh_token&refresh_token={s()}', tresc=json.dumps({'access_token': jwt, 'refresh_token': s()})),
         w('https://app.example/api/zamowienia', [('Authorization', f'Bearer {jwt}'), ('Referer', f'https://app.example/callback?code={kod}')], tresc='{"zamowienia":[17]}'),
         w('https://app.example/api/pliki', [('X-Api-Key', s())], tresc=json.dumps({'adres': f'https://pliki.example/a.pdf?sig={s()}'})),
         w('https://app.example/blad', [('Cookie', f'app={s()}')], tresc='500')]
    return {'log': {'entries': e}}, n


def wszystkie(h):
    return set(re.findall(r'SEKRET\d\d', json.dumps(h)))


def tylko_authorization(h):
    for e in h['log']['entries']:
        for x in e['request']['headers']:
            if x['name'].lower() == 'authorization':
                x['value'] = 'USUNIETE'
    return h


def naglowki(h):
    zle = {'authorization', 'cookie', 'set-cookie', 'x-api-key', 'proxy-authorization'}
    for e in h['log']['entries']:
        for x in e['request']['headers'] + e['response']['headers']:
            if x['name'].lower() in zle:
                x['value'] = 'USUNIETE'
    return h


def lista_dozwolonych(h):
    """zostaje tylko to, co potrzebne do błędu: metoda, ścieżka bez parametrów i nazwy nagłówków"""
    return {'log': {'entries': [{'request': {'method': e['request']['method'], 'url': e['request']['url'].split('?')[0], 'headers': [x['name'] for x in e['request']['headers']]},
                                 'response': {'headers': [x['name'] for x in e['response']['headers']], 'rozmiar': len(e['response']['content']['text'])}} for e in h['log']['entries']]}}


def sesje():
    """złodziej ma kopię ciasteczka po 45 minutach od logowania; czy wejdzie i jak długo posiedzi (minuty)?"""
    P = {'brak ochrony, sesja 12 godzin': (720, False, False), 'sesja 30 minut': (30, False, False), 'sesja 60 minut': (60, False, False), 'sprawdzenie sieci': (720, True, False),
         'klucz urządzenia': (720, False, True), 'sesja 60 minut i klucz': (60, False, True)}
    W = {}
    for n, (ttl, siec, klucz) in P.items():
        for skad in ('inna sieć', 'ta sama sieć'):
            blok = klucz or siec and skad == 'inna sieć'
            W.setdefault(n, []).append(0 if blok else max(0, ttl - 45))
    return W


def main():
    W = {'czyszczenie': {}, 'sesje': sesje()}
    for naz, f in (('bez czyszczenia', lambda h: h), ('tylko Authorization', tylko_authorization), ('znane nagłówki', naglowki), ('lista dozwolonych pól', lista_dozwolonych)):
        h, n = har()
        W['sekretow'] = n
        W['czyszczenie'][naz] = len(wszystkie(f(h)))
    print(json.dumps(W, ensure_ascii=False, indent=None if '--json' in sys.argv else 1))


if __name__ == '__main__':
    main()
