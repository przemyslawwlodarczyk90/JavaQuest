"""Lokalna demonstracja semantyki ponowień. Brak sieci i prawdziwych płatności."""
from copy import deepcopy


class Reports:
    def __init__(self):
        self.reports = {}
        self.events = []
        self.requests = {}
        self.next_id = 1

    def put(self, report_id, payload):
        self.reports[report_id] = deepcopy(payload)
        self.events.append(("PUT", report_id))

    def post(self, payload):
        report_id = self.next_id
        self.next_id += 1
        self.reports[report_id] = deepcopy(payload)
        self.events.append(("POST", report_id))
        return report_id

    def delete(self, report_id):
        existed = report_id in self.reports
        self.reports.pop(report_id, None)
        self.events.append(("DELETE", report_id))
        return 204 if existed else 404

    def post_with_key(self, key, payload):
        if key in self.requests:
            previous, result = self.requests[key]
            if previous != payload:
                raise ValueError("Klucz przypisany do innej treści")
            return result
        result = self.post(payload)
        self.requests[key] = (deepcopy(payload), result)
        return result


def main():
    payload = {"kind": "monthly"}
    store = Reports()
    store.put("known", payload)
    store.put("known", payload)
    assert list(store.reports) == ["known"]
    assert len(store.events) == 2
    print("PUT x2: 1 zasób, 2 zdarzenia audytu")

    a = store.post(payload)
    b = store.post(payload)
    assert a != b
    print("POST x2 bez kontraktu deduplikacji: 2 różne zasoby")

    first = store.delete("known")
    second = store.delete("known")
    assert (first, second) == (204, 404)
    assert "known" not in store.reports
    print("DELETE x2: 204, 404; stan docelowy nadal brak zasobu")

    store = Reports()
    first = store.post_with_key("test-123", payload)
    second = store.post_with_key("test-123", payload)
    assert first == second and len(store.reports) == 1
    print("POST z kluczem w modelu: 1 wynik dla tej samej treści")

    try:
        store.post_with_key("test-123", {"kind": "different"})
    except ValueError:
        print("Inna treść pod tym samym kluczem: REJECT")
    else:
        raise AssertionError("Niespójny kontrakt")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
