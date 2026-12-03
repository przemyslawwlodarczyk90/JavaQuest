"""Lab 18/04: bezpieczeństwo i logowanie PowerShell.

Część 1 (host Windows, TYLKO procesy potomne, bez zmian w systemie): polityki wykonywania, odczyt ustawień logowania z
rejestru zasad, próba uruchomienia silnika PowerShell 2.0 (atak downgrade), tryb ograniczonego języka (Constrained
Language Mode) ustawiony wewnątrz sesji procesu potomnego ($ExecutionContext.SessionState.LanguageMode — zmiana
jednokierunkowa, ginie z procesem) — testy typowych konstrukcji ataków (Add-Type, Net.WebClient, COM, typy .NET).
Część 2 (kontener mcr.microsoft.com/powershell:lts-debian-12): Script Block Logging do syslog przy trzech warstwach
zaciemnienia; logowanie włączone i wyłączone; detektor po stronie hosta składa bloki i ocenia ich treść.
Lab usuwa obraz, jeśli go pobrał. Uruchom (Windows + Docker): python -I ns18_04_ps_lab.py [--json] [--keep-image]
"""
import base64
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "mcr.microsoft.com/powershell:lts-debian-12"

TESTS = [
    ("language_mode", "$ExecutionContext.SessionState.LanguageMode"),
    ("add_type", "Add-Type -TypeDefinition 'public class L18 { public static int X() { return 18; } }'; [L18]::X()"),
    ("webclient", "(New-Object Net.WebClient).GetType().FullName"),
    ("com_object", "(New-Object -ComObject Shell.Application).GetType().Name"),
    ("math_core_type", "[Math]::Sqrt(324)"),
    ("process_type", "[System.Diagnostics.Process]::GetCurrentProcess().ProcessName"),
    ("file_type", "[System.IO.File]::Exists('C:\\Windows\\win.ini')"),
    ("base64_decode", "[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('bGFiMTg='))"),
    ("cmdlet", "(Get-Date -Year 2026 -Month 12 -Day 3).DayOfWeek"),
]
HOST_PS = r"""
$ErrorActionPreference = 'Continue'
function Out-Kv($k, $v) { Write-Output ("{0}`t{1}" -f $k, ($v -replace "`r?`n", ' ')) }
Out-Kv 'ps_version' $PSVersionTable.PSVersion.ToString()
Out-Kv 'exec_policy' ((Get-ExecutionPolicy -List | ForEach-Object { "$($_.Scope)=$($_.ExecutionPolicy)" }) -join ';')
foreach ($k in 'ScriptBlockLogging','ModuleLogging','Transcription') {
  $p = Get-ItemProperty "HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\$k" -ErrorAction SilentlyContinue
  Out-Kv "policy_$k" ($(if ($p) { ($p.PSObject.Properties | Where-Object Name -like 'Enable*' | ForEach-Object { "$($_.Name)=$($_.Value)" }) -join ';' } else { 'nieskonfigurowane' }))
}
"""


def ps(cmd, env=None):
    r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8;" + cmd],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", env=env, timeout=120)
    return (r.stdout + r.stderr).strip()


def first_err(s):
    s = re.sub(r"\s+", " ", s)
    for pat in [r"(Cannot [^.]*\.)", r"(Nie można [^.]*\.)", r"(Nie[^.]*obsługiwan[^.]*\.)", r"([^.]*language mode[^.]*\.)", r"([^.]*trybie języka[^.]*\.)"]:
        m = re.search(pat, s, re.I)
        if m: return m.group(1).strip()[:200]
    return s[:200]


def host_part():
    res = {}
    for line in ps(HOST_PS).splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1); res[k] = v
    v2 = subprocess.run(["powershell", "-Version", "2", "-NoProfile", "-Command", "$PSVersionTable.PSVersion.ToString()"],
                        capture_output=True, timeout=60)
    dec = lambda b: b.decode("utf-16-le", "replace") if b.count(b"\x00") > len(b) // 4 else b.decode("oem", "replace")
    res["ps_v2"] = re.sub(r"\s+", " ", (dec(v2.stderr) + " | wersja: " + dec(v2.stdout)).strip())[:240]
    rows = []
    for name, code in TESTS:
        full = ps(code)
        clm = ps("$ExecutionContext.SessionState.LanguageMode = 'ConstrainedLanguage'; Invoke-Expression @'\n" + code + "\n'@")
        rows.append({"test": name, "code": code, "full": full.splitlines()[0][:120] if full else "", "clm": clm.splitlines()[0][:120] if clm and "rror" not in clm and "nie" not in clm.lower()[:3] else first_err(clm)})
    res["clm_tests"] = rows
    return res


def entropy(s):
    if not s: return 0.0
    from collections import Counter
    c = Counter(s); n = len(s)
    return -sum(v / n * math.log2(v / n) for v in c.values())


SUSPICIOUS = ["frombase64string", "invoke-expression", "iex", "net.webclient", "downloadstring", "invoke-webrequest", "virtualalloc",
              "amsiutils", "reflection.assembly", "encodedcommand", "-enc", "stage2", "198.51.100.7"]


def blocks(syslog):
    """Składa bloki „Creating Scriptblock text (i of n)” i zwraca listę treści z poziomem (Verbose/Warning)."""
    out = []
    for line in syslog.splitlines():
        m = re.search(r"\[ScriptBlock_Compile_Detail:ExecuteCommand\.Create\.(\w+)\] Creating Scriptblock text \((\d+) of (\d+)\):#012(.*?)#012#012ScriptBlock ID: ([0-9a-f-]+)", line)
        if m:
            out.append({"level": m.group(1), "text": m.group(4).replace("#012", "\n").replace("#011", "\t"), "id": m.group(5)})
    return out


def score(text):
    t = text.lower()
    hits = [k for k in SUSPICIOUS if re.search(r"(?<![a-z])" + re.escape(k) + r"(?![a-z])", t)]
    b64 = re.findall(r"[A-Za-z0-9+/]{40,}={0,2}", text)
    return hits, len(b64), round(entropy(text), 2)


def container_part():
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    body = open(os.path.join(HERE, "ns18_04_ps_lab", "scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", IMG, "bash", "-s"], input=body, capture_output=True, timeout=900)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    kv = dict(l.split("\t", 1) for l in r.stdout.decode("utf-8", "replace").splitlines() if "\t" in l)
    res = {"version": kv.get("VERSION"), "enc_len": kv.get("ENC_LEN"), "enc_head": kv.get("ENC_HEAD")}
    for mode in ("ON", "OFF"):
        log = base64.b64decode(kv.get("LOG_" + mode, "")).decode("utf-8", "replace")
        bl = [b for b in blocks(log) if b["text"].strip() not in ("$global:?", "prompt")]
        res[mode] = {"output": kv.get("OUT_" + mode, "").strip(), "syslog_lines": len(log.splitlines()),
                     "blocks": [{"level": b["level"], "text": b["text"][:400], "hits": score(b["text"])[0], "b64": score(b["text"])[1],
                                 "entropy": score(b["text"])[2]} for b in bl]}
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    res = {"host": host_part(), "container": container_part()}
    blob = json.dumps(res, ensure_ascii=False)
    for secret in filter(None, [os.environ.get("COMPUTERNAME"), os.environ.get("USERNAME")]):
        assert secret.lower() not in blob.lower(), "dane identyfikujące w wyniku"
    assert len(res["container"]["ON"]["blocks"]) >= 3
    if "--json" in sys.argv:
        print(blob)
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
