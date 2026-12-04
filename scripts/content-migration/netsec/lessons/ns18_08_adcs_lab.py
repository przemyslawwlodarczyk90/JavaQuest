"""Lab 18/08: analizator błędnych konfiguracji Active Directory Certificate Services (ESC1–ESC8).

AD CS pozwala wystawiać certyfikaty, którymi można uwierzytelniać się w domenie (Kerberos PKINIT, Schannel). Źle
skonfigurowany szablon lub urząd (CA) pozwala zwykłemu użytkownikowi wystawić sobie certyfikat podszywający się pod
administratora domeny — to rodzina ataków ESC (Certified Pre-Owned, SpecterOps). Ten lab NIE stawia prawdziwego CA
(to robi się statycznie, jak Certipy/Certify/Locksmith): modeluje realistyczny zestaw szablonów i ustawień CA
(EKU, flagi, prawa zapisu/zgłoszenia, SDDL) i wykrywa ESC1–ESC8 oraz liczy, ile ścieżek do eskalacji istnieje przed
i po remediacji. Czysty Python, bez sieci. Uruchom: python -I ns18_08_adcs_lab.py [--json]

Modelowane grupy niskouprzywilejowane (mogą zgłaszać/pisać): Domain Users, Authenticated Users, Domain Computers.
"""
import copy
import json
import sys

LOW = {"Domain Users", "Authenticated Users", "Everyone", "Domain Computers"}
CLIENT_AUTH = {"Client Authentication", "Smart Card Logon", "PKINIT Client Authentication", "Any Purpose", "SubCA"}

# --- EKU (Enhanced Key Usage) ---
# --- zestaw szablonów (odwzorowuje typowe realne konfiguracje) ---
TEMPLATES = [
    {"name": "User", "enabled": True, "ekus": ["Client Authentication", "Secure Email", "EFS"],
     "enrollee_supplies_subject": False, "manager_approval": False, "authorized_signatures": 0,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Admins"]},
    {"name": "Machine", "enabled": True, "ekus": ["Client Authentication", "Server Authentication"],
     "enrollee_supplies_subject": False, "manager_approval": False, "authorized_signatures": 0,
     "enroll_rights": ["Domain Computers"], "write_rights": ["Domain Admins"]},
    # ESC1: zgłaszający podaje dowolny SAN + EKU uwierzytelniania klienta + zgłoszenie dla niskich uprawnień
    {"name": "WebServerSSO", "enabled": True, "ekus": ["Client Authentication", "Server Authentication"],
     "enrollee_supplies_subject": True, "manager_approval": False, "authorized_signatures": 0,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Admins"]},
    # ESC2: Any Purpose EKU + zgłoszenie dla niskich uprawnień
    {"name": "AllPurpose", "enabled": True, "ekus": ["Any Purpose"],
     "enrollee_supplies_subject": False, "manager_approval": False, "authorized_signatures": 0,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Admins"]},
    # ESC3: Certificate Request Agent (enrollment agent) dla niskich uprawnień
    {"name": "EnrollmentAgent", "enabled": True, "ekus": ["Certificate Request Agent"],
     "enrollee_supplies_subject": False, "manager_approval": False, "authorized_signatures": 0,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Admins"]},
    # ESC4: słaby SDDL szablonu — prawo zapisu dla grupy niskouprzywilejowanej (można przerobić szablon na ESC1)
    {"name": "LegacyApp", "enabled": True, "ekus": ["Client Authentication"],
     "enrollee_supplies_subject": False, "manager_approval": True, "authorized_signatures": 0,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Users"]},
    # szablon pozornie podobny do ESC1, ale wymaga zatwierdzenia menedżera (bezpieczny)
    {"name": "CodeSigning", "enabled": True, "ekus": ["Code Signing"],
     "enrollee_supplies_subject": True, "manager_approval": True, "authorized_signatures": 1,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Admins"]},
    # wyłączony szablon z ryzykowną konfiguracją (nieopublikowany — nie jest ścieżką)
    {"name": "OldSmartcard", "enabled": False, "ekus": ["Smart Card Logon"],
     "enrollee_supplies_subject": True, "manager_approval": False, "authorized_signatures": 0,
     "enroll_rights": ["Domain Users"], "write_rights": ["Domain Admins"]},
]

# --- ustawienia urzędu certyfikacji (CA) ---
CA = {
    "name": "LAB18-CA",
    "editf_attributesubjectaltname2": True,   # ESC6: SAN w dowolnym zgłoszeniu
    "web_enrollment_http": True,              # ESC8: web enrollment po HTTP (podatny na NTLM relay)
    "enforce_encryption_requests": False,     # brak EPA/HTTPS → ESC8 łatwiejszy
    # SDDL CA: ManageCA / ManageCertificates
    "manage_ca": ["Domain Admins"],
    "manage_certificates": ["Domain Admins", "Cert Publishers", "Domain Users"],  # ESC7: ManageCertificates dla Domain Users
}


def low(sids):
    return [s for s in sids if s in LOW]


def analyze(templates, ca):
    findings = []
    for t in templates:
        if not t["enabled"]:
            continue
        low_enroll = low(t["enroll_rights"])
        client_auth = any(e in CLIENT_AUTH for e in t["ekus"])
        no_guard = not t["manager_approval"] and t["authorized_signatures"] == 0
        # ESC1
        if t["enrollee_supplies_subject"] and client_auth and low_enroll and no_guard:
            findings.append({"esc": "ESC1", "template": t["name"], "principals": low_enroll,
                             "why": "zgłaszający podaje dowolny SAN + EKU uwierzytelniania klienta, brak zatwierdzenia"})
        # ESC2 (Any Purpose lub brak EKU)
        if ("Any Purpose" in t["ekus"] or not t["ekus"]) and low_enroll and no_guard:
            findings.append({"esc": "ESC2", "template": t["name"], "principals": low_enroll,
                             "why": "EKU Any Purpose (lub brak EKU) — certyfikat do dowolnego celu, w tym uwierzytelniania"})
        # ESC3 (Enrollment Agent)
        if "Certificate Request Agent" in t["ekus"] and low_enroll and no_guard:
            findings.append({"esc": "ESC3", "template": t["name"], "principals": low_enroll,
                             "why": "EKU Certificate Request Agent — zgłaszanie certyfikatów w imieniu innych"})
        # ESC4 (słaby SDDL szablonu)
        low_write = low(t["write_rights"])
        if low_write:
            findings.append({"esc": "ESC4", "template": t["name"], "principals": low_write,
                             "why": "prawo zapisu szablonu dla grupy niskouprzywilejowanej — można przerobić szablon (np. na ESC1)"})
    # ESC6 (EDITF_ATTRIBUTESUBJECTALTNAME2)
    if ca["editf_attributesubjectaltname2"]:
        findings.append({"esc": "ESC6", "template": ca["name"], "principals": ["(dowolny zgłaszający)"],
                         "why": "EDITF_ATTRIBUTESUBJECTALTNAME2 — SAN można dodać do DOWOLNEGO zgłoszenia, nawet z bezpiecznego szablonu"})
    # ESC7 (ManageCA/ManageCertificates dla niskich uprawnień)
    for perm in ("manage_ca", "manage_certificates"):
        lw = low(ca.get(perm, []))
        if lw:
            findings.append({"esc": "ESC7", "template": ca["name"], "principals": lw,
                             "why": f"uprawnienie {perm} dla grupy niskouprzywilejowanej — kontrola nad CA (zatwierdzanie, publikacja szablonów)"})
    # ESC8 (web enrollment HTTP bez EPA → NTLM relay)
    if ca["web_enrollment_http"] and not ca["enforce_encryption_requests"]:
        findings.append({"esc": "ESC8", "template": ca["name"], "principals": ["(konta komputerów przez NTLM relay)"],
                         "why": "web enrollment po HTTP bez EPA/HTTPS — podatny na przekazanie NTLM (relay) konta komputera (np. DC)"})
    return findings


def remediate(templates, ca):
    t2 = copy.deepcopy(templates)
    c2 = copy.deepcopy(ca)
    for t in t2:
        # ESC1/CodeSigning: wymuś zatwierdzenie menedżera tam, gdzie zgłaszający podaje SAN
        if t["enrollee_supplies_subject"]:
            t["manager_approval"] = True
        # ESC2/ESC3: zawęź EKU i zgłoszenie
        if "Any Purpose" in t["ekus"]:
            t["ekus"] = ["Client Authentication"]
            t["manager_approval"] = True
        if "Certificate Request Agent" in t["ekus"]:
            t["enroll_rights"] = ["Cert Publishers"]
            t["manager_approval"] = True
        # ESC4: usuń prawo zapisu dla niskich uprawnień
        t["write_rights"] = [s for s in t["write_rights"] if s not in LOW] or ["Domain Admins"]
    # ESC6/ESC8
    c2["editf_attributesubjectaltname2"] = False
    c2["web_enrollment_http"] = False
    c2["enforce_encryption_requests"] = True
    # ESC7: ManageCertificates tylko dla uprawnionych
    c2["manage_certificates"] = [s for s in c2["manage_certificates"] if s not in LOW]
    return t2, c2


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    before = analyze(TEMPLATES, CA)
    t2, c2 = remediate(TEMPLATES, CA)
    after = analyze(t2, c2)
    by_esc = {}
    for f in before:
        by_esc.setdefault(f["esc"], []).append(f["template"])
    out = {
        "templates_total": len(TEMPLATES),
        "templates_enabled": sum(1 for t in TEMPLATES if t["enabled"]),
        "findings_before": before,
        "findings_after": after,
        "count_before": len(before),
        "count_after": len(after),
        "esc_types_before": sorted(by_esc.keys()),
        "by_esc": by_esc,
        "ca": {"name": CA["name"], "editf_san2": CA["editf_attributesubjectaltname2"],
               "web_http": CA["web_enrollment_http"]},
    }
    assert out["count_after"] == 0, after
    assert set(out["esc_types_before"]) == {"ESC1", "ESC2", "ESC3", "ESC4", "ESC6", "ESC7", "ESC8"}, out["esc_types_before"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
