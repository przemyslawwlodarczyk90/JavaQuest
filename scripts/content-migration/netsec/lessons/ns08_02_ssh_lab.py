"""Lab 08/02: od Telnetu do SSH — prawdziwy sshd (OpenSSH z Git for Windows / Linux) na 127.0.0.1.

1. Telnet-podobna usługa logowania i rejestrujący proxy: hasło i polecenia widać w przechwyconych bajtach.
2. SSH przez ten sam proxy: widoczny tylko baner wersji, a hasło-sekret z polecenia nie występuje w bajtach.
3. ssh -vv: wynegocjowane algorytmy (wymiana kluczy, klucz hosta, szyfr, MAC).
4. Klucz hosta: odcisk SHA256, known_hosts, a po wymianie klucza ostrzeżenie
   „REMOTE HOST IDENTIFICATION HAS CHANGED” i odmowa połączenia.
5. Certyfikaty SSH: CA użytkowników podpisuje klucz z principalem; sshd z TrustedUserCAKeys przyjmuje
   certyfikat, odrzuca certyfikat z innym principalem.
6. Przekierowanie lokalne -L do usługi echo „w sieci wewnętrznej”.
Uruchom: python -I ns08_02_ssh_lab.py [--json]   (OpenSSH: ssh, sshd, ssh-keygen)
"""
import getpass
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time

WIN = os.name == "nt"
BIN = r"C:\Program Files\Git\usr\bin" if WIN else "/usr/bin"
SSH, SSHD, KEYGEN = (os.path.join(BIN, n + (".exe" if WIN else "")) for n in ("ssh", "sshd", "ssh-keygen"))
USER = getpass.getuser()
SECRET = "SEKRET-7f3a91"


def posix(p):
    if not WIN:
        return p
    return subprocess.run([os.path.join(BIN, "cygpath.exe"), "-u", p], capture_output=True, text=True).stdout.strip()


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


class Recorder:
    """Proxy TCP zapisujący bajty w obu kierunkach."""
    def __init__(self, target):
        self.target, self.data = target, bytearray()
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(4)
        threading.Thread(target=self.loop, daemon=True).start()

    def loop(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            u = socket.create_connection(self.target)
            for a, b in ((c, u), (u, c)):
                threading.Thread(target=self.pump, args=(a, b), daemon=True).start()

    def pump(self, a, b):
        try:
            while True:
                x = a.recv(65536)
                if not x:
                    break
                self.data += x
                b.sendall(x)
        except OSError:
            pass
        finally:
            try:
                b.shutdown(socket.SHUT_WR)
            except OSError:
                pass


def telnet_like():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)

    def run():
        c, _ = s.accept()
        c.sendall(b"atlas-legacy login: "); c.recv(100)
        c.sendall(b"Password: "); c.recv(100)
        c.sendall(b"$ "); c.recv(100); c.sendall(b"ok\r\n"); c.close()
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()


def telnet_client(addr):
    with socket.create_connection(addr) as c:
        c.recv(100); c.sendall(b"admin\r\n"); c.recv(100); c.sendall(b"hunter2\r\n"); c.recv(10)
        c.sendall(("echo " + SECRET + "\r\n").encode()); time.sleep(0.2)


def echo_server():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(4)

    def run():
        while True:
            try:
                c, _ = s.accept()
            except OSError:
                return
            d = c.recv(1024); c.sendall(b"echo:" + d); c.close()
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname()[1]


def keygen(path, *extra):
    subprocess.run([KEYGEN, "-q", "-t", "ed25519", "-N", "", "-f", path, *extra], check=True, capture_output=True)


def start_sshd(d, port, hostkey, extra=""):
    cfg = os.path.join(d, "sshd_config")
    open(cfg, "w").write(f"Port {port}\nListenAddress 127.0.0.1\nHostKey \"{posix(hostkey)}\"\nPidFile \"{posix(os.path.join(d, 'sshd.pid'))}\"\n"
                         f"AuthorizedKeysFile \"{posix(os.path.join(d, 'authorized_keys'))}\"\nStrictModes no\nPasswordAuthentication no\n"
                         f"AllowTcpForwarding yes\n{extra}")
    p = subprocess.Popen([SSHD, "-D", "-e", "-f", posix(cfg)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for _ in range(100):
        try:
            socket.create_connection(("127.0.0.1", port), timeout=0.2).close(); return p
        except OSError:
            time.sleep(0.1)
    raise RuntimeError("sshd nie wystartował")


def ssh(d, port, identity, cmd, kh, verbose=False, extra=()):
    args = [SSH, "-i", posix(identity), "-o", "UserKnownHostsFile=\"" + posix(kh) + "\"", "-o", "StrictHostKeyChecking=accept-new",
            "-o", "BatchMode=yes", "-o", "IdentitiesOnly=yes", "-p", str(port), *extra]
    if verbose:
        args.append("-vv")
    args += [f"{USER}@127.0.0.1", cmd]
    r = subprocess.run(args, capture_output=True, text=True, timeout=30)
    return r.returncode, r.stdout.strip(), r.stderr


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0802-")
    procs = []
    try:
        # 1. Telnet-podobny
        rec_t = Recorder(telnet_like()); telnet_client(rec_t.s.getsockname()); time.sleep(0.3)
        tdata = bytes(rec_t.data)
        # klucze
        hk, uk, ca = (os.path.join(d, n) for n in ("host_ed25519", "user", "user_ca"))
        keygen(hk); keygen(uk); keygen(ca)
        shutil.copy(uk + ".pub", os.path.join(d, "authorized_keys"))
        port = free_port()
        procs.append(start_sshd(d, port, hk))
        kh = os.path.join(d, "known_hosts")
        # 2. SSH przez rejestrujący proxy
        rec_s = Recorder(("127.0.0.1", port))
        rc, out, _ = ssh(d, rec_s.s.getsockname()[1], uk, "echo " + SECRET, os.path.join(d, "kh_proxy"))
        time.sleep(0.3)
        sdata = bytes(rec_s.data)
        # 3. negocjacja
        rc3, _, err = ssh(d, port, uk, "true", kh, verbose=True)
        kex = re.search(r"kex: algorithm: (\S+)", err).group(1)
        hka = re.search(r"kex: host key algorithm: (\S+)", err).group(1)
        cip = re.search(r"kex: server->client cipher: (\S+) MAC: (\S+)", err)
        server_ver = re.search(r"Remote protocol version ([\d.]+), remote software version (\S+)", err)
        # 4. odcisk i zmiana klucza hosta
        fp = subprocess.run([KEYGEN, "-lf", hk + ".pub"], capture_output=True, text=True).stdout.split()[1]
        kh_entries = len(open(kh).read().splitlines())
        procs[-1].terminate(); procs[-1].wait()
        os.remove(hk); os.remove(hk + ".pub"); keygen(hk)
        procs.append(start_sshd(d, port, hk))
        rc4, _, err4 = ssh(d, port, uk, "true", kh)
        changed = "REMOTE HOST IDENTIFICATION HAS CHANGED" in err4
        # 5. certyfikaty SSH
        procs[-1].terminate(); procs[-1].wait()
        open(os.path.join(d, "authorized_keys"), "w").close()
        subprocess.run([KEYGEN, "-q", "-s", ca, "-I", "atlas-ola", "-n", USER, "-V", "+1h", uk + ".pub"], check=True, capture_output=True)
        uk2 = os.path.join(d, "user2"); keygen(uk2)
        subprocess.run([KEYGEN, "-q", "-s", ca, "-I", "atlas-intruz", "-n", "root", "-V", "+1h", uk2 + ".pub"], check=True, capture_output=True)
        cert_info = subprocess.run([KEYGEN, "-Lf", uk + "-cert.pub"], capture_output=True, text=True).stdout
        procs.append(start_sshd(d, port, hk, f"TrustedUserCAKeys \"{posix(ca + '.pub')}\"\n"))
        kh2 = os.path.join(d, "kh2")
        rc5a, out5a, _ = ssh(d, port, uk, "echo cert-ok", kh2, extra=("-o", "CertificateFile=\"" + posix(uk + "-cert.pub") + "\""))
        rc5b, _, err5b = ssh(d, port, uk2, "echo cert-ok", kh2, extra=("-o", "CertificateFile=\"" + posix(uk2 + "-cert.pub") + "\""))
        # 6. przekierowanie lokalne
        eport, lport = echo_server(), free_port()
        fwd = subprocess.Popen([SSH, "-i", posix(uk), "-o", "CertificateFile=\"" + posix(uk + "-cert.pub") + "\"", "-o", "UserKnownHostsFile=\"" + posix(kh2) + "\"",
                                "-o", "BatchMode=yes", "-o", "ExitOnForwardFailure=yes", "-N", "-L", f"{lport}:127.0.0.1:{eport}", "-p", str(port),
                                f"{USER}@127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        procs.append(fwd)
        reply = b""
        for _ in range(50):
            try:
                with socket.create_connection(("127.0.0.1", lport), timeout=1) as c:
                    c.sendall(b"SELECT 1"); reply = c.recv(100)
                if reply:
                    break
            except OSError:
                time.sleep(0.1)
    finally:
        for p in procs:
            try:
                p.terminate(); p.wait(5)
            except Exception:
                pass
        shutil.rmtree(d, ignore_errors=True)
    assert b"hunter2" in tdata and SECRET.encode() in tdata
    assert rc == 0 and out == SECRET and SECRET.encode() not in sdata and sdata.startswith(b"SSH-2.0-")
    assert rc3 == 0 and changed and rc4 != 0
    assert rc5a == 0 and out5a == "cert-ok" and rc5b != 0
    assert reply == b"echo:SELECT 1"
    principals = re.search(r"Principals:\s*\n\s*(\S+)", cert_info).group(1)
    out = dict(telnet=dict(bytes=len(tdata), password_visible=True, sample=tdata.decode(errors="replace").replace("\r", "")[:120]),
               ssh=dict(bytes=len(sdata), banner=sdata.split(b"\r\n")[0].decode(), secret_visible=False),
               kex=kex, hostkey_alg=hka, cipher=cip.group(1), mac=cip.group(2), server=server_ver.group(2) if server_ver else "",
               fingerprint=fp, kh_entries=kh_entries, changed=changed, cert=dict(principal=principals, ok=rc5a == 0, wrong_principal_rejected=rc5b != 0),
               forward=reply.decode())
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
