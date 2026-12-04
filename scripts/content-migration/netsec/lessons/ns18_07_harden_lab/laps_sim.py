"""Symulacja LAPS: promień rażenia współdzielonego lokalnego konta administratora kontra unikalne hasła (lekcja 18/07).

Model: 60 stacji i serwerów, każdy z lokalnym kontem administratora. W scenariuszu „przed” wszystkie mają to samo
hasło (jeden obraz instalacyjny) — atakujący, który zdobędzie NT-hash tego konta z jednej maszyny, robi pass-the-hash
na wszystkie pozostałe (ruch boczny bez łamania). W scenariuszu „po” (LAPS/Windows LAPS) każda maszyna ma inne losowe
hasło przechowywane w AD z kontrolą dostępu i rotacją — przejęcie jednej maszyny nie daje żadnej innej.
Liczymy promień rażenia (ile maszyn osiągalnych z jednego przejętego lokalnego administratora). Czysty Python.
"""
import hashlib
import json
import random

random.seed(1807)
N = 60


def nthash(pw):
    # stand-in za NT-hash: liczy się tylko równość skrótów (md4 bywa wyłączony w OpenSSL 3),
    # a promień rażenia zależy od tego, czy hasła są identyczne, nie od samej wartości skrótu
    return hashlib.sha256(pw.encode("utf-16le")).hexdigest()


hosts = [f"WS{str(i).zfill(3)}" if i < 45 else f"SRV{str(i - 45).zfill(2)}" for i in range(N)]

# --- PRZED: jedno hasło lokalnego administratora na wszystkich (złoty obraz) ---
shared_pw = "Firma#Admin2021"
before = {h: nthash(shared_pw) for h in hosts}
# atakujący zdobywa hash z jednej stacji (WS000) i próbuje PtH na resztę
compromised = "WS000"
victim_hash = before[compromised]
reachable_before = [h for h, nh in before.items() if nh == victim_hash]

# --- PO: LAPS — unikalne losowe hasło na każdej maszynie ---
def rand_pw():
    al = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#%^&*"
    return "".join(random.choice(al) for _ in range(20))


after = {h: nthash(rand_pw()) for h in hosts}
victim_hash_after = after[compromised]
reachable_after = [h for h, nh in after.items() if nh == victim_hash_after]

uniq_before = len(set(before.values()))
uniq_after = len(set(after.values()))

out = {
    "hosts": N,
    "before": {"unique_passwords": uniq_before, "blast_radius": len(reachable_before),
               "pct": round(100 * len(reachable_before) / N)},
    "after": {"unique_passwords": uniq_after, "blast_radius": len(reachable_after),
              "pct": round(100 * len(reachable_after) / N)},
    "compromised": compromised,
}
print(json.dumps(out, ensure_ascii=False))
