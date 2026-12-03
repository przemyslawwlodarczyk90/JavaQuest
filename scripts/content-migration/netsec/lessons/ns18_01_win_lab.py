"""Lab 18/01: architektura bezpieczeństwa Windows na stacji ucznia — WYŁĄCZNIE ODCZYT, bez uprawnień administratora.

Zbiera: token bieżącego procesu (whoami /user /groups /priv: SID-y, atrybuty, poziom integralności, przywileje),
ustawienia UAC, ochronę LSA (RunAsPPL), stan VBS/Credential Guard, SDDL wybranych katalogów, rozkład procesów na sesje
i dostęp do ścieżek procesów systemowych; część Java (WinLab.java) — widoczność procesów i próby dostępu do plików.
Anonimizacja: nazwy grup zastępowane kanonicznymi nazwami dobrze znanych SID-ów, SID-y kont i grup lokalnych maskowane,
nazwa komputera, konta Microsoft i użytkownika usuwane. Nic nie jest zmieniane w systemie.
Uruchom (Windows): python -I ns18_01_win_lab.py [--json]
"""
import csv
import io
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
JAVA = os.path.join(os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5"), "bin", "java")

WELL_KNOWN = {
    "S-1-1-0": "Everyone", "S-1-2-0": "LOCAL", "S-1-2-1": "CONSOLE LOGON", "S-1-5-4": "NT AUTHORITY\\INTERACTIVE",
    "S-1-5-11": "NT AUTHORITY\\Authenticated Users", "S-1-5-15": "NT AUTHORITY\\This Organization",
    "S-1-5-113": "NT AUTHORITY\\Local account", "S-1-5-114": "NT AUTHORITY\\Local account and member of Administrators group",
    "S-1-5-32-544": "BUILTIN\\Administrators", "S-1-5-32-545": "BUILTIN\\Users", "S-1-5-32-559": "BUILTIN\\Performance Log Users",
    "S-1-5-64-36": "NT AUTHORITY\\Cloud Account Authentication", "S-1-5-64-10": "NT AUTHORITY\\NTLM Authentication",
    "S-1-16-4096": "Mandatory Label\\Low Mandatory Level", "S-1-16-8192": "Mandatory Label\\Medium Mandatory Level",
    "S-1-16-12288": "Mandatory Label\\High Mandatory Level", "S-1-16-16384": "Mandatory Label\\System Mandatory Level",
}

PS = r"""
$ErrorActionPreference = 'SilentlyContinue'
function Out-Kv($k, $v) { Write-Output ("{0}`t{1}" -f $k, ($v -replace "`r?`n", '\n')) }
$p = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System'
Out-Kv 'uac' ("EnableLUA={0};ConsentPromptBehaviorAdmin={1};PromptOnSecureDesktop={2};FilterAdministratorToken={3}" -f $p.EnableLUA, $p.ConsentPromptBehaviorAdmin, $p.PromptOnSecureDesktop, $p.FilterAdministratorToken)
$l = Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa'
Out-Kv 'lsa' ("RunAsPPL={0};RunAsPPLBoot={1};LsaCfgFlags={2};LmCompatibilityLevel={3};NoLMHash={4}" -f $l.RunAsPPL, $l.RunAsPPLBoot, $l.LsaCfgFlags, $l.LmCompatibilityLevel, $l.NoLMHash)
$dg = Get-CimInstance -Namespace root\Microsoft\Windows\DeviceGuard -ClassName Win32_DeviceGuard
Out-Kv 'vbs' ("VirtualizationBasedSecurityStatus={0};SecurityServicesConfigured={1};SecurityServicesRunning={2}" -f $dg.VirtualizationBasedSecurityStatus, ($dg.SecurityServicesConfigured -join ','), ($dg.SecurityServicesRunning -join ','))
Out-Kv 'os' ((Get-CimInstance Win32_OperatingSystem).Caption + ' ' + [Environment]::OSVersion.Version.ToString())
Out-Kv 'sddl_system32' ((Get-Acl 'C:\Windows\System32').Sddl)
Out-Kv 'owner_system32' ((Get-Acl 'C:\Windows\System32').Owner)
Out-Kv 'sddl_programdata' ((Get-Acl 'C:\ProgramData').Sddl)
$procs = Get-Process
Out-Kv 'sessions' (($procs | Group-Object SessionId | Sort-Object Name | ForEach-Object { "{0}:{1}" -f $_.Name, $_.Count }) -join ';')
$names = 'System','smss','csrss','wininit','winlogon','services','lsass','svchost','explorer','MsMpEng'
Out-Kv 'sysprocs' (($names | ForEach-Object { $n = $_; $x = $procs | Where-Object Name -eq $n | Select-Object -First 1; if ($x) { "{0}:{1}:{2}" -f $n, $x.SessionId, ([bool]$x.Path) } }) -join ';')
Out-Kv 'svchost_count' (($procs | Where-Object Name -eq 'svchost').Count)
$lang = $ExecutionContext.SessionState.LanguageMode
Out-Kv 'ps_language' $lang
"""


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return r.stdout


def whoami(arg):
    """whoami pisze w stronie kodowej OEM konsoli (np. 852 dla pl-PL)."""
    r = subprocess.run(["whoami", arg, "/fo", "csv"], capture_output=True)
    return r.stdout.decode("oem", "replace")


def kv(out):
    return {k: v.replace("\\n", "\n") for k, v in (l.split("\t", 1) for l in out.splitlines() if "\t" in l)}


def rows(csv_text):
    return list(csv.reader(io.StringIO(csv_text)))[1:]


def anon_sid(sid):
    if sid in WELL_KNOWN:
        return sid
    m = re.match(r"S-1-5-21-\d+-\d+-\d+-(\d+)$", sid)
    return "S-1-5-21-…-" + m.group(1) if m else re.sub(r"\d{4,}", "…", sid)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ps = kv(sh(["powershell", "-NoProfile", "-NonInteractive", "-Command",
                "[Console]::OutputEncoding=[Text.Encoding]::UTF8;" + PS]))
    res = {}
    user = rows(whoami("/user"))[0]
    res["user_sid"] = anon_sid(user[1])
    groups = []
    for name, typ, sid, attrs in rows(whoami("/groups")):
        if typ == "Label":
            res["integrity"] = WELL_KNOWN.get(sid, sid)
            continue
        canon = WELL_KNOWN.get(sid)
        if canon is None:
            short = name.split("\\")[-1]
            canon = ("MicrosoftAccount\\<konto Microsoft>" if name.startswith("MicrosoftAccount") else "KOMPUTER\\" + short)
        groups.append({"name": canon, "sid": anon_sid(sid), "type": typ, "attrs": attrs})
    res["groups"] = groups
    res["privileges"] = [{"name": n, "state": s} for n, _, s in rows(whoami("/priv"))]
    for k in ("uac", "lsa", "vbs", "os", "sessions", "sysprocs", "svchost_count", "ps_language", "owner_system32"):
        res[k] = ps.get(k, "")
    res["sddl_system32"] = ps.get("sddl_system32", "")
    res["sddl_programdata"] = ps.get("sddl_programdata", "")
    res["java"] = kv(sh([JAVA, "-Dstdout.encoding=UTF-8", os.path.join(HERE, "ns18_01_win_lab", "WinLab.java")]))
    blob = json.dumps(res, ensure_ascii=False)
    for secret in filter(None, [os.environ.get("COMPUTERNAME"), os.environ.get("USERNAME"), os.environ.get("USERDOMAIN")]):
        assert secret.lower() not in blob.lower(), "dane identyfikujące w wyniku"
    assert "@" not in blob, "adres e-mail w wyniku"
    if "--json" in sys.argv:
        print(blob)
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
