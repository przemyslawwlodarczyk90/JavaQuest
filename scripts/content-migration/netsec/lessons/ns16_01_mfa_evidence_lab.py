"""Ćwiczenie klasyfikacji dowodów MFA. Nie weryfikuje żadnych prawdziwych poświadczeń."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Evidence:
    categories: frozenset[str]
    fresh: bool
    enrolled: bool


def accepts_mfa(evidence):
    categories = set()
    for item in evidence:
        if not item.fresh or not item.enrolled:
            return False
        categories.update(item.categories)
    return len(categories) >= 2


def check():
    password = Evidence(frozenset({"knowledge"}), True, True)
    pin = Evidence(frozenset({"knowledge"}), True, True)
    otp_device = Evidence(frozenset({"possession"}), True, True)
    activated_key = Evidence(frozenset({"possession", "inherence"}), True, True)
    reused_otp = Evidence(frozenset({"possession"}), False, True)
    unbound_key = Evidence(frozenset({"possession"}), True, False)
    fixtures = [
        ("password+pin", [password, pin], False),
        ("password+otp", [password, otp_device], True),
        ("two-possession", [otp_device, otp_device], False),
        ("activated-key", [activated_key], True),
        ("reused-otp", [password, reused_otp], False),
        ("unbound-key", [password, unbound_key], False),
        ("empty", [], False),
    ]
    for label, evidence, expected in fixtures:
        result = accepts_mfa(evidence)
        assert result is expected, label
        print(f"{label}: {'ACCEPT' if result else 'REJECT'}")
    print(f"RESULT: {len(fixtures)} przypadków OK")


if __name__ == "__main__":
    check()
