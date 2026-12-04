"""Detekcja ataków na Kerberos/NTLM w logach kontrolera Samba AD (lekcja 18/06).

Czyta log KDC (log.samba: tekstowe linie Heimdal + JSON auth_json_audit) i log SMB (log.smbd: JSON), dzieli zdarzenia
wg znaczników faz (PHASE ...) wstawionych przez run.sh i liczy sygnatury, których używa obrońca:
 - spray/brute: ENC-TS Pre-authentication z NT_STATUS_WRONG_PASSWORD (odpowiednik 4771/4625 status 0x18),
 - AS-REP roasting: konta z flagą DONT_REQ_PREAUTH + AS-REQ bez preauth (4768 Pre-Auth Type 0),
 - Kerberoasting: TGS-REQ SUCCESS z etype biletu 23 (RC4/0x17) dla kont usług (4769 z 0x17),
 - NTLM/pass-the-hash: NTLMSSP/NTLMv2 — PtH nieodróżnialne od logowania hasłem (ten sam wpis),
 - skuteczność poprawek: po wymuszeniu AES bilet TGS ma etype 18.
Wypisuje JSON (ostatnia linia).
"""
import json
import re
import sys

kdc_path, smb_path, crack_path = sys.argv[1], sys.argv[2], sys.argv[3]


def by_phase(path):
    """Zwraca listę (faza, [linie]) w kolejności występowania."""
    phases, cur, buf = [], "init", []
    for line in open(path, encoding="utf-8", errors="replace"):
        s = line.strip()
        if s.startswith("PHASE "):
            phases.append((cur, buf)); cur, buf = s.split(" ", 1)[1], []
        else:
            buf.append(line.rstrip("\n"))
    phases.append((cur, buf))
    return phases


def auth_events(lines):
    """JSON zdarzenia uwierzytelnienia z linii (auth_json_audit)."""
    out = []
    for l in lines:
        i = l.find("{")
        if i < 0:
            continue
        try:
            o = json.loads(l[i:])
        except ValueError:
            continue
        if o.get("type") == "Authentication":
            out.append(o["Authentication"])
    return out


TGS = re.compile(r"TGS-REQ SUCCESS .* (MSSQLSvc/\S+|HTTP/\S+) .*etype=(\d+)/(\d+)")
ASREQ = re.compile(r"AS-REQ (\S+?)@LAB18\.LOCAL from")

kdc = dict(by_phase(kdc_path))
smb = dict(by_phase(smb_path))

# --- faza normal: baza ---
normal = auth_events(kdc.get("normal", []))
normal_ok = sum(1 for a in normal if a["status"] == "NT_STATUS_OK")
normal_typo = sum(1 for a in normal if a["status"] == "NT_STATUS_WRONG_PASSWORD")

# --- spray ---
spray = auth_events(kdc.get("spray", []))
spray_fail = sum(1 for a in spray if a["status"] == "NT_STATUS_WRONG_PASSWORD")
spray_ok = sum(1 for a in spray if a["status"] == "NT_STATUS_OK")
spray_accounts = sorted({a.get("clientAccount") or a.get("becameAccount") for a in spray} - {None})

# --- brute force jednego konta (blokada) ---
brute = auth_events(kdc.get("brute", []))
brute_fail = sum(1 for a in brute if a["status"] == "NT_STATUS_WRONG_PASSWORD")
brute_locked = sum(1 for a in brute if "LOCKED" in a["status"] or a["status"] == "NT_STATUS_ACCOUNT_LOCKED_OUT")
brute_target = next((a.get("clientAccount") or a.get("becameAccount") for a in brute), None)

# --- AS-REP ---
asrep_vuln = []
for l in kdc.get("asrep", []):
    if l.strip().startswith("ASREP_VULN"):
        asrep_vuln = [x for x in l.split(" ", 1)[1].split(",") if x]
asrep_asreq = sorted({m.group(1) for ln in kdc.get("asrep", []) for m in [ASREQ.search(ln)] if m})

# --- Kerberoast (faza kerberoast) ---
roast = {}
for l in kdc.get("kerberoast", []):
    m = TGS.search(l)
    if m:
        roast[m.group(1)] = {"skey_etype": int(m.group(2)), "ticket_etype": int(m.group(3))}
# po poprawkach (recheck)
roast_after = {}
for l in kdc.get("recheck", []):
    m = TGS.search(l)
    if m:
        roast_after[m.group(1)] = int(m.group(3))

# --- NTLM / PtH (smbd) ---
ntlm = auth_events(smb.get("ntlm", []))
ntlm_ok = [a for a in ntlm if a["status"] == "NT_STATUS_OK"]
ntlm_fail = [a for a in ntlm if a["status"] != "NT_STATUS_OK"]

# --- łamanie offline ---
crack = json.load(open(crack_path, encoding="utf-8"))

ETNAME = {17: "aes128-cts", 18: "aes256-cts", 23: "arcfour (RC4)", 24: "N/A"}
out = {
    "normal": {"ok": normal_ok, "typos": normal_typo},
    "spray": {"attempts": len(spray), "fail": spray_fail, "hits": spray_ok, "accounts": len(spray_accounts)},
    "brute": {"target": brute_target, "fail": brute_fail, "locked": brute_locked},
    "asrep": {"vulnerable": asrep_vuln, "as_req_accounts": asrep_asreq},
    "kerberoast": {spn: {"ticket_etype": v["ticket_etype"], "etype_name": ETNAME.get(v["ticket_etype"], str(v["ticket_etype"])),
                         "roastable": v["ticket_etype"] == 23} for spn, v in roast.items()},
    "kerberoast_after": {spn: {"ticket_etype": e, "etype_name": ETNAME.get(e, str(e))} for spn, e in roast_after.items()},
    "ntlm": {
        "ok": len(ntlm_ok), "fail": len(ntlm_fail),
        "signature": (ntlm_ok[0]["serviceDescription"] + " / " + ntlm_ok[0]["authDescription"] + " / " + ntlm_ok[0]["passwordType"]) if ntlm_ok else None,
        "pth_indistinguishable": len(ntlm_ok) >= 2,  # logowanie hasłem i PtH dają ten sam wpis
    },
    "crack": crack,
    "roastable_count": sum(1 for v in roast.values() if v["ticket_etype"] == 23),
    "fixed_to_aes": sum(1 for e in roast_after.values() if e == 18),
}
print(json.dumps(out, ensure_ascii=False))
