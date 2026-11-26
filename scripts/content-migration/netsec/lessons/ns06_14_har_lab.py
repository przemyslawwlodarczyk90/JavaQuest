"""Laboratorium 06/14: analiza HAR 1.2 i bezpieczne udostępnianie.

1. Buduje syntetyczny HAR ładowania strony Atlasu (10 żądań, czasy w ms).
2. Liczy czas każdego wpisu zgodnie ze specyfikacją HAR: time = blocked + dns + connect + send + wait + receive,
   gdzie -1 oznacza „nie dotyczy”, a ssl jest ZAWARTE w connect (nie dodaje się go drugi raz).
3. Wskazuje dominujący etap (kolejka, DNS, TCP, TLS, TTFB, transfer).
4. Usuwa z HAR dane wrażliwe: Authorization, Cookie, Set-Cookie, tokeny w query i hasła w treści POST.
Uruchom: python -I scripts/content-migration/netsec/lessons/ns06_14_har_lab.py [--json]
"""
import copy
import json
import sys
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

STAGES = {"blocked": "kolejka (blocked)", "dns": "DNS", "tcp": "TCP connect", "ssl": "TLS",
          "send": "wysłanie", "wait": "TTFB (wait)", "receive": "transfer (receive)"}

# (url, blocked, dns, connect, ssl, send, wait, receive)
ENTRIES = [
    ("https://atlas.example/", 2, 180, 95, 60, 1, 120, 15),
    ("https://atlas.example/assets/app.js", 1, -1, -1, -1, 1, 40, 900),
    ("https://atlas.example/api/me", 3, -1, -1, -1, 1, 1450, 5),
    ("https://cdn.atlas.example/fonts/inter.woff2", 0, 12, 380, 330, 1, 25, 30),
    ("https://atlas.example/api/reports?id=7&token=abc123", 0, -1, -1, -1, 1, 85, 12),
    ("https://img.atlas.example/hero.webp", 650, -1, -1, -1, 1, 30, 40),
    ("https://analytics.partner.example/collect", 1, 2100, 40, 25, 1, 30, 2),
    ("https://atlas.example/api/progress", 2, -1, -1, -1, 1, 210, 1600),
    ("https://atlas.example/login", 1, -1, -1, -1, 2, 95, 8),
    ("https://atlas.example/api/search?q=sieci", 0, -1, -1, -1, 1, 33, 4),
]


def har():
    entries = []
    for url, blocked, dns, connect, ssl, send, wait, receive in ENTRIES:
        req_headers = [{"name": "Accept", "value": "*/*"}, {"name": "Cookie", "value": "SESSION=synthetic-session-42"}]
        post = None
        if url.endswith("/login"):
            post = {"mimeType": "application/x-www-form-urlencoded", "text": "username=ala&password=Synthetic-Pass-1"}
        if "/api/" in url:
            req_headers.append({"name": "Authorization", "value": "Bearer eyJsynthetic.token.value"})
        entries.append({
            "startedDateTime": "2026-11-26T10:00:00.000Z",
            "request": {"method": "POST" if post else "GET", "url": url, "headers": req_headers,
                        "queryString": [{"name": k, "value": v} for k, v in parse_qsl(urlsplit(url).query)],
                        **({"postData": post} if post else {})},
            "response": {"status": 200, "headers": [{"name": "Set-Cookie", "value": "SESSION=synthetic-session-42; Secure; HttpOnly"}]},
            "timings": {"blocked": blocked, "dns": dns, "connect": connect, "ssl": ssl,
                        "send": send, "wait": wait, "receive": receive},
        })
    return {"log": {"version": "1.2", "creator": {"name": "ns06_14_har_lab", "version": "1"}, "entries": entries}}


def total(t):
    """Czas wpisu według HAR 1.2: ssl jest częścią connect, -1 = nie dotyczy."""
    return sum(max(0, t[k]) for k in ("blocked", "dns", "connect", "send", "wait", "receive"))


def culprit(t):
    parts = {"blocked": t["blocked"], "dns": t["dns"], "ssl": t["ssl"],
             "tcp": (t["connect"] - max(0, t["ssl"])) if t["connect"] >= 0 else -1,
             "send": t["send"], "wait": t["wait"], "receive": t["receive"]}
    key = max(parts, key=lambda k: parts[k])
    return STAGES[key], parts[key]


SENSITIVE_HEADERS = {"authorization", "cookie", "set-cookie", "proxy-authorization", "x-api-key"}
SENSITIVE_PARAMS = {"token", "access_token", "code", "password", "secret", "api_key"}


def sanitize(doc):
    out = copy.deepcopy(doc)
    for e in out["log"]["entries"]:
        for part in (e["request"], e["response"]):
            for h in part["headers"]:
                if h["name"].lower() in SENSITIVE_HEADERS:
                    h["value"] = "[USUNIĘTO]"
        u = urlsplit(e["request"]["url"])
        q = [(k, "[USUNIĘTO]" if k.lower() in SENSITIVE_PARAMS else v) for k, v in parse_qsl(u.query)]
        e["request"]["url"] = urlunsplit((u.scheme, u.netloc, u.path, urlencode(q, safe="[]ĘŃĄŚŁŻŹĆÓ"), u.fragment))
        for p in e["request"].get("queryString", []):
            if p["name"].lower() in SENSITIVE_PARAMS:
                p["value"] = "[USUNIĘTO]"
        post = e["request"].get("postData")
        if post and post.get("text"):
            post["text"] = urlencode([(k, "[USUNIĘTO]" if k.lower() in SENSITIVE_PARAMS else v)
                                      for k, v in parse_qsl(post["text"])], safe="[]ĘŃĄŚŁŻŹĆÓ")
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    doc = har()
    rows = []
    for e in doc["log"]["entries"]:
        t = e["timings"]
        stage, ms = culprit(t)
        rows.append({"url": e["request"]["url"], "timings": t, "total": total(t), "culprit": stage, "culprit_ms": ms})
    assert rows[0]["total"] == 413 and rows[0]["culprit"] == "DNS"          # 2+180+95+1+120+15, ssl w connect
    assert rows[3]["culprit"] == "TLS" and rows[3]["total"] == 448
    assert rows[2]["culprit"] == "TTFB (wait)" and rows[5]["culprit"] == "kolejka (blocked)"
    clean = json.dumps(sanitize(doc), ensure_ascii=False)
    for secret in ("synthetic-session-42", "eyJsynthetic", "abc123", "Synthetic-Pass-1"):
        assert secret not in clean, secret
    assert "synthetic-session-42" in json.dumps(doc)                         # oryginał zawierał sekrety
    if "--json" in sys.argv:
        print(json.dumps(rows, ensure_ascii=False))
        return
    print(f"{'URL':52} {'razem':>6}  dominujący etap")
    for r in rows:
        print(f"{r['url'][:52]:52} {r['total']:>5} ms  {r['culprit']} ({r['culprit_ms']} ms)")
    slowest = max(rows, key=lambda r: r["total"])
    print(f"\nNajwolniejsze żądanie: {slowest['url']} — {slowest['total']} ms, głównie {slowest['culprit']}")
    print("Sanityzacja: Authorization, Cookie, Set-Cookie, token w query i hasło w POST zastąpione [USUNIĘTO]")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
