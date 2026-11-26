"""Laboratorium 16/09: zaufanie OIDC dla GitHub Actions → AWS i skanowanie sekretów.

Część 1 modeluje warunki polityki zaufania roli IAM (AssumeRoleWithWebIdentity) dla tokenów OIDC
GitHub Actions: StringEquals dla aud, StringLike dla sub, sprawdzenie dostawcy (iss) i ważności.
Podpis tokenu i pobieranie kluczy JWKS wykonuje AWS STS — tu są poza zakresem.
Część 2 to prosty skaner sekretów: wzorce + entropia Shannona. Wszystkie dane są syntetyczne.
Uruchom: python -I scripts/content-migration/netsec/lessons/ns16_09_workload_identity_lab.py [--json]
"""
import json
import math
import re
import sys

ISS = "https://token.actions.githubusercontent.com"
NOW = 1_800_000_000


def like(pattern, value):
    """StringLike w IAM: * = dowolny ciąg (także pusty), ? = jeden znak; reszta dosłownie."""
    rx = "".join(".*" if c == "*" else "." if c == "?" else re.escape(c) for c in pattern)
    return re.fullmatch(rx, value) is not None


POLICIES = {
    "dobra": {"aud": "sts.amazonaws.com", "sub": ["repo:atlas-org/atlas-api:environment:production"]},
    "wildcard": {"aud": "sts.amazonaws.com", "sub": ["repo:atlas-org/*"]},
    "bez sub": {"aud": "sts.amazonaws.com", "sub": None},
}


def evaluate(policy, token):
    p = POLICIES[policy]
    if token["iss"] != ISS:
        return "DENY: inny dostawca OIDC"
    if token["exp"] <= NOW:
        return "DENY: token wygasł"
    if token["aud"] != p["aud"]:
        return "DENY: aud"
    if p["sub"] is not None and not any(like(s, token["sub"]) for s in p["sub"]):
        return "DENY: sub"
    return "ALLOW"


def tok(sub, aud="sts.amazonaws.com", iss=ISS, exp=NOW + 300):
    return {"sub": sub, "aud": aud, "iss": iss, "exp": exp}


TOKENS = [
    ("Wdrożenie z environment production", tok("repo:atlas-org/atlas-api:environment:production")),
    ("Push na main bez environment", tok("repo:atlas-org/atlas-api:ref:refs/heads/main")),
    ("Gałąź funkcji", tok("repo:atlas-org/atlas-api:ref:refs/heads/feature/x")),
    ("Pull request", tok("repo:atlas-org/atlas-api:pull_request")),
    ("Inne repozytorium organizacji", tok("repo:atlas-org/hackathon-2026:ref:refs/heads/main")),
    ("Repozytorium o podobnej nazwie w obcej organizacji", tok("repo:atlas-org-fork/atlas-api:environment:production")),
    ("Obce repozytorium dowolnej organizacji", tok("repo:evil-user/anything:ref:refs/heads/main")),
    ("Zły odbiorca tokenu", tok("repo:atlas-org/atlas-api:environment:production", aud="https://github.com/atlas-org")),
    ("Token z innego dostawcy", tok("repo:atlas-org/atlas-api:environment:production", iss="https://gitlab.example/")),
    ("Token po czasie ważności", tok("repo:atlas-org/atlas-api:environment:production", exp=NOW - 1)),
]

SAMPLE = """\
# application.yml (syntetyczny)
aws.access-key-id: AKIAZ7SYNTHETIC0Q4XR
aws.docs-example: AKIAIOSFODNN7EXAMPLE
github.token: ghp_Synth3ticT0kenValue00000000000000000
spring.datasource.password: changeit
jwt.secret: 9fK2xQ7vLp3ZmN8rT1wY6uB4sD0aH5jE
-----BEGIN OPENSSH PRIVATE KEY-----
feature.flag.name: enable-new-dashboard-for-mentors
"""

PATTERNS = [
    ("Klucz dostępu AWS", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Token GitHub (classic PAT)", re.compile(r"\bghp_[A-Za-z0-9]{36}\b")),
    ("Klucz prywatny", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
]


def entropy(s):
    counts = {c: s.count(c) for c in set(s)}
    return -sum(n / len(s) * math.log2(n / len(s)) for n in counts.values())


def scan(text):
    findings = []
    for line_no, line in enumerate(text.splitlines(), 1):
        for name, rx in PATTERNS:
            for m in rx.finditer(line):
                if m.group().endswith("EXAMPLE"):
                    findings.append((line_no, name, "pominięty: przykład z dokumentacji"))
                else:
                    findings.append((line_no, name, "sekret"))
        value = line.split(":", 1)[1].strip() if ":" in line else ""
        if len(value) >= 20 and " " not in value and entropy(value) >= 4.0 and not any(rx.search(line) for _, rx in PATTERNS):
            findings.append((line_no, f"wysoka entropia ({entropy(value):.2f} bit/znak)", "do weryfikacji"))
    return findings


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rows = [{"label": label, "token": t, **{p: evaluate(p, t) for p in POLICIES}} for label, t in TOKENS]
    assert [r["dobra"] for r in rows].count("ALLOW") == 1
    assert [r["wildcard"] for r in rows].count("ALLOW") == 5          # każde repo i gałąź organizacji
    assert rows[6]["bez sub"] == "ALLOW"                               # dowolne repo z GitHub!
    assert rows[5]["wildcard"] == "DENY: sub"                          # atlas-org-fork nie pasuje do atlas-org/*
    found = scan(SAMPLE)
    secrets = [f for f in found if f[2] == "sekret"]
    assert len(secrets) == 3 and any("EXAMPLE" in SAMPLE.splitlines()[f[0] - 1] for f in found if f[2].startswith("pominięty"))
    assert any(f[2] == "do weryfikacji" and f[0] == 6 for f in found)
    assert not any(f[0] == 8 for f in found)                           # zwykła nazwa flagi to nie sekret
    if "--json" in sys.argv:
        print(json.dumps({"rows": rows, "findings": found}, ensure_ascii=False))
        return
    print(f"{'Token':52} {'dobra':18} {'wildcard':18} bez sub")
    for r in rows:
        print(f"{r['label']:52} {r['dobra']:18} {r['wildcard']:18} {r['bez sub']}")
    print("\nSkaner sekretów (wzorce + entropia):")
    for line_no, name, verdict in found:
        print(f"  linia {line_no}: {name} -> {verdict}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
