"""Klient labu 21/07: scan — które usługi są osiągalne; get URL [email] — żądanie z opcjonalnym podrobionym nagłówkiem;
login EMAIL — pełne logowanie OIDC przez formularz dex (biblioteka standardowa, ciasteczka w pamięci)."""
import http.cookiejar
import json
import re
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request

a = sys.argv[1:]
jar = http.cookiejar.CookieJar()
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))


def get(url, data=None, headers={}):
    try:
        r = op.open(urllib.request.Request(url, data, headers), timeout=5)
        return r.status, r.geturl(), r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.geturl(), e.read().decode()
    except OSError:
        return 0, url, "nieosiągalny"


if a[0] == "scan":
    r = {}
    for h, p in (("panel", 8000), ("db", 5432), ("db", 22), ("proxy.lab", 4180)):
        try:
            socket.create_connection((h, p), 2).close()
            r[f"{h}:{p}"] = True
        except OSError:
            r[f"{h}:{p}"] = False
elif a[0] == "get":
    s, u, b = get(a[1], headers={"X-Forwarded-Email": a[2]} if len(a) > 2 else {})
    r = {"status": s, "host": urllib.parse.urlparse(u).hostname, "login": "password" in b and "<form" in b, "body": b[:60] if b.startswith(("panel", "nieos")) else ""}
else:
    s, u, b = get("http://proxy.lab:4180/")
    act = urllib.parse.urljoin(u, re.search(r'action="([^"]+)"', b)[1].replace("&amp;", "&"))
    s, u, b = get(act, urllib.parse.urlencode({"login": a[1], "password": "password"}).encode())
    r = {"status": s, "host": urllib.parse.urlparse(u).hostname, "body": b[:60] if b.startswith("panel") else ""}
    if s == 200:
        r["spoof"] = get("http://proxy.lab:4180/", headers={"X-Forwarded-Email": "szef@corp.lab"})[2][:60]
        get("http://proxy.lab:4180/oauth2/sign_out")
        r["po_wylogowaniu_panel"] = get("http://proxy.lab:4180/")[2].startswith("panel")
print(json.dumps(r, ensure_ascii=False))
