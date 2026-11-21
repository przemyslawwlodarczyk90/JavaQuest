"""Reprezentacje i kompresja na danych syntetycznych. Python 3, bez sieci."""
import gzip


def select_exact(offers, preferences):
    """Model jawnych typów, bez wildcard, parametrów ani parsera HTTP."""
    candidates = [(preferences.get(media, 0), -index, media)
                  for index, media in enumerate(offers)]
    quality, _, media = max(candidates)
    return media if quality > 0 else None


def main():
    offers = ["application/json", "text/plain"]
    tests = [
        ({"application/json": 1, "text/plain": 0.5}, "application/json"),
        ({"application/json": 0, "text/plain": 0.8}, "text/plain"),
        ({"application/json": 0, "text/plain": 0}, None),
        ({"application/json": 0.7, "text/plain": 0.7}, "application/json"),
    ]
    for preferences, expected in tests:
        assert select_exact(offers, preferences) == expected

    raw = ("Zażółć " * 100).encode("utf-8")
    encoded = gzip.compress(raw, mtime=0)
    assert gzip.decompress(encoded) == raw
    print("NEGOTIATION: 4 przypadki OK (model dokładnych typów)")
    print(f"RAW_BYTES: {len(raw)}")
    print(f"GZIP_BYTES: {len(encoded)}")
    print(f"CONTENT_LENGTH_GZIP: {len(encoded)}")
    print(f"REDUCTION_PERCENT: {(1 - len(encoded) / len(raw)) * 100:.2f}")
    print("RESULT: round-trip OK")
    # Rozmiar gzip może zależeć od wersji biblioteki kompresji.


if __name__ == "__main__":
    main()
