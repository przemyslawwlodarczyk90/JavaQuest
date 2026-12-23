"""Lab 08/03: przesyłanie plików — FTP (pasywny i aktywny), FTPS, SFTP, TFTP i przesyłanie różnicowe.

1. Minimalny serwer FTP (RFC 959: USER, PASS, PASV, PORT, RETR, AUTH TLS/PBSZ/PROT z RFC 4217)
   i klient ftplib przez rejestrujący proxy kanału sterującego: hasło jawne w FTP, niewidoczne w FTPS.
   Odpowiedź 227 (PASV) i polecenie PORT dekodowane na adres i port; adres prywatny w PASV za NAT.
2. SFTP przez prawdziwy sshd (OpenSSH, podsystem sftp-server) i rejestrujący proxy: zawartość pliku
   nie występuje w przechwyconych bajtach.
3. Minimalny TFTP (RFC 1350) na UDP: liczba bloków DATA po 512 B i ACK dla pliku.
4. Przesyłanie różnicowe w stylu rsync: skróty bloków po 4 KiB, wysyłane tylko zmienione bloki.
Uruchom: python -I ns08_03_filetransfer_lab.py [--json]   (openssl, OpenSSH: sshd, sftp, ssh-keygen)
"""
import ftplib
import getpass
import hashlib
import io
import json
import os
import re
import shutil
import socket
import ssl
import struct
import subprocess
import sys
import tempfile
import threading
import time

WIN = os.name == "nt"
BIN = r"C:\Program Files\Git\usr\bin" if WIN else "/usr/bin"
SSHD, SFTP, KEYGEN = (os.path.join(BIN, n + (".exe" if WIN else "")) for n in ("sshd", "sftp", "ssh-keygen"))
SFTP_SERVER = "/usr/lib/ssh/sftp-server" if WIN else "/usr/lib/openssh/sftp-server"
CONTENT = b"id;kwota;konto\n1;48500.00;PL61109010140000071219812874\n" * 40
PASSWORD = "Partner#2026"


def posix(p):
    if not WIN:
        return p
    return subprocess.run([os.path.join(BIN, "cygpath.exe"), "-u", p], capture_output=True, text=True).stdout.strip()


class Recorder:
    def __init__(self, target):
        self.target, self.data = target, bytearray()
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(8)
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


class MiniFtp:
    """Serwer FTP na jedno połączenie sterujące; pasywny lub aktywny; opcjonalnie AUTH TLS."""
    def __init__(self, tlsctx=None, advertise="127.0.0.1"):
        self.tlsctx, self.advertise = tlsctx, advertise
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(1)
        self.log = []
        threading.Thread(target=self.run, daemon=True).start()

    def run(self):
        c, _ = self.s.accept()
        f = c.makefile("rwb")
        prot_p, data_sock, active = False, None, None

        def send(line):
            f.write((line + "\r\n").encode()); f.flush()
        send("220 Atlas partner FTP")
        while True:
            line = f.readline().decode().strip()
            if not line:
                break
            cmd, _, arg = line.partition(" ")
            cmd = cmd.upper()
            self.log.append(cmd)
            if cmd == "AUTH" and self.tlsctx:
                send("234 AUTH TLS ok"); f.close()
                c = self.tlsctx.wrap_socket(c, server_side=True); f = c.makefile("rwb")
            elif cmd == "PBSZ":
                send("200 PBSZ=0")
            elif cmd == "PROT":
                prot_p = arg.upper() == "P"; send("200 Protection set")
            elif cmd == "USER":
                send("331 Password required")
            elif cmd == "PASS":
                send("230 Logged in")
            elif cmd in ("TYPE",):
                send("200 Type set")
            elif cmd == "PASV":
                data_sock = socket.socket(); data_sock.bind(("127.0.0.1", 0)); data_sock.listen(1)
                p = data_sock.getsockname()[1]
                h = self.advertise.replace(".", ",")
                send(f"227 Entering Passive Mode ({h},{p // 256},{p % 256})")
            elif cmd == "PORT":
                n = [int(x) for x in arg.split(",")]
                active = (".".join(map(str, n[:4])), n[4] * 256 + n[5]); send("200 PORT ok")
            elif cmd == "RETR":
                send("150 Opening data connection")
                if active:
                    d = socket.create_connection(active)
                else:
                    d, _ = data_sock.accept()
                if prot_p and self.tlsctx:
                    d = self.tlsctx.wrap_socket(d, server_side=True)
                d.sendall(CONTENT)
                if prot_p and self.tlsctx:
                    try:
                        d = d.unwrap()  # close_notify przed zamknięciem kanału danych
                    except (ssl.SSLError, OSError):
                        pass
                d.close()
                send("226 Transfer complete")
            elif cmd == "QUIT":
                send("221 Bye"); break
            else:
                send("502 Not implemented")
        c.close()


def ftp_session(tls, passive=True, advertise="127.0.0.1", tlsctx=None, cafile=None):
    srv = MiniFtp(tlsctx if tls else None, advertise)
    rec = Recorder(srv.s.getsockname())
    host, port = rec.s.getsockname()
    if tls:
        cctx = ssl.create_default_context(cafile=cafile); cctx.check_hostname = False
        ftp = ftplib.FTP_TLS(context=cctx)
    else:
        ftp = ftplib.FTP()
    ftp.connect(host, port, timeout=5)
    if tls:
        ftp.auth()
    ftp.login("partner", PASSWORD)
    if tls:
        ftp.prot_p()
    ftp.set_pasv(passive)
    if passive and advertise != "127.0.0.1":
        ftp.trust_server_pasv_ipv4_address = True
        try:
            ftp.retrbinary("RETR raport.csv", lambda b: None)
            got = "OK"
        except OSError as e:
            got = "błąd: " + type(e).__name__
    else:
        buf = io.BytesIO(); ftp.retrbinary("RETR raport.csv", buf.write); got = len(buf.getvalue())
    try:
        ftp.quit()
    except Exception:
        pass
    time.sleep(0.2)
    data = bytes(rec.data).decode(errors="replace")
    pasv = re.search(r"227 Entering Passive Mode \((\d+),(\d+),(\d+),(\d+),(\d+),(\d+)\)", data)
    port_cmd = re.search(r"PORT (\d+),(\d+),(\d+),(\d+),(\d+),(\d+)", data)
    return dict(received=got, password_visible=PASSWORD in data, commands=srv.log,
                pasv=[int(x) for x in pasv.groups()] if pasv else None, port_cmd=[int(x) for x in port_cmd.groups()] if port_cmd else None,
                control_bytes=len(rec.data))


# ---------- SFTP ----------
def sftp_session(d):
    hk, uk = os.path.join(d, "hk"), os.path.join(d, "uk")
    for k in (hk, uk):
        subprocess.run([KEYGEN, "-q", "-t", "ed25519", "-N", "", "-f", k], check=True, capture_output=True)
    shutil.copy(uk + ".pub", os.path.join(d, "authorized_keys"))
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    cfg = os.path.join(d, "sshd_config")
    open(cfg, "w").write(f"Port {port}\nListenAddress 127.0.0.1\nHostKey \"{posix(hk)}\"\nPidFile \"{posix(os.path.join(d, 'pid'))}\"\n"
                         f"AuthorizedKeysFile \"{posix(os.path.join(d, 'authorized_keys'))}\"\nStrictModes no\nPasswordAuthentication no\n"
                         f"Subsystem sftp {SFTP_SERVER}\n")
    p = subprocess.Popen([SSHD, "-D", "-e", "-f", posix(cfg)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try:
                socket.create_connection(("127.0.0.1", port), timeout=0.2).close(); break
            except OSError:
                time.sleep(0.1)
        rec = Recorder(("127.0.0.1", port))
        src = os.path.join(d, "raport.csv"); open(src, "wb").write(CONTENT)
        batch = os.path.join(d, "batch"); open(batch, "w").write(f"put \"{posix(src)}\" \"{posix(os.path.join(d, 'odebrany.csv'))}\"\n")
        r = subprocess.run([SFTP, "-b", posix(batch), "-i", posix(uk), "-o", "StrictHostKeyChecking=accept-new",
                            "-o", "UserKnownHostsFile=\"" + posix(os.path.join(d, "kh")) + "\"", "-P", str(rec.s.getsockname()[1]),
                            f"{getpass.getuser()}@127.0.0.1"], capture_output=True, text=True, timeout=60)
        time.sleep(0.3)
        ok = os.path.exists(os.path.join(d, "odebrany.csv")) and open(os.path.join(d, "odebrany.csv"), "rb").read() == CONTENT
        return dict(rc=r.returncode, transferred=ok, content_visible=b"PL61109010140000071219812874" in bytes(rec.data),
                    bytes=len(rec.data), banner=bytes(rec.data).split(b"\r\n")[0].decode())
    finally:
        p.terminate(); p.wait(5)


# ---------- TFTP ----------
def tftp(size=1300):
    data = os.urandom(size)
    srv = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); srv.bind(("127.0.0.1", 0))
    log = []

    def run():
        req, addr = srv.recvfrom(516)
        assert struct.unpack("!H", req[:2])[0] == 1  # RRQ
        t = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); t.bind(("127.0.0.1", 0))  # nowy port (TID)
        blk = 1
        while True:
            chunk = data[(blk - 1) * 512: blk * 512]
            t.sendto(struct.pack("!HH", 3, blk) + chunk, addr); log.append(("DATA", blk, len(chunk)))
            ack, _ = t.recvfrom(4); log.append(("ACK", struct.unpack("!HH", ack)[1], 0))
            if len(chunk) < 512:
                break
            blk += 1
    th = threading.Thread(target=run, daemon=True); th.start()
    c = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    c.sendto(struct.pack("!H", 1) + b"firmware.bin\x00octet\x00", srv.getsockname())
    got = b""
    server_ports = set()
    while True:
        pkt, addr = c.recvfrom(516); server_ports.add(addr[1])
        op, blk = struct.unpack("!HH", pkt[:4]); got += pkt[4:]
        c.sendto(struct.pack("!HH", 4, blk), addr)
        if len(pkt) - 4 < 512:
            break
    th.join(2)
    return dict(size=size, blocks=sum(1 for x in log if x[0] == "DATA"), last=log[-2][2], ok=got == data,
                packets=len(log) + 1, tid_changed=srv.getsockname()[1] not in server_ports)


# ---------- przesyłanie różnicowe ----------
def delta(size=1024 * 1024, block=4096, changed=(37, 200)):
    old = bytearray(os.urandom(size)); new = bytearray(old)
    for bi in changed:
        new[bi * block + 10] ^= 0xFF
    h = lambda b: hashlib.sha256(b).digest()
    sig = [h(old[i:i + block]) for i in range(0, size, block)]
    send = [i // block for i in range(0, size, block) if h(new[i:i + block]) != sig[i // block]]
    return dict(size=size, block=block, blocks=len(sig), sent_blocks=send, sent_bytes=len(send) * block,
                saving=round(100 * (1 - len(send) * block / size), 2))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0803-")
    try:
        k, c = os.path.join(d, "k.pem"), os.path.join(d, "c.pem")
        subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", k, "-out", c,
                        "-days", "2", "-subj", "/CN=ftp.partner.test"], check=True, capture_output=True)
        sctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); sctx.load_cert_chain(c, k)
        ftp_pasv = ftp_session(False, True)
        ftp_act = ftp_session(False, False)
        ftps = ftp_session(True, True, tlsctx=sctx, cafile=c)
        ftp_nat = ftp_session(False, True, advertise="10.20.30.40")
        sftp = sftp_session(d)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    t, dl = tftp(), delta()
    p = ftp_pasv["pasv"]
    assert ftp_pasv["password_visible"] and not ftps["password_visible"] and ftps["received"] == len(CONTENT)
    assert ftp_act["port_cmd"] and "PORT" in ftp_act["commands"] and "PASV" in ftp_pasv["commands"]
    assert ftp_nat["pasv"][:4] == [10, 20, 30, 40] and ftp_nat["received"] != len(CONTENT)
    assert sftp["transferred"] and not sftp["content_visible"]
    assert t["ok"] and t["blocks"] == 3 and t["last"] == 1300 - 1024
    assert dl["sent_blocks"] == [37, 200] and dl["blocks"] == 256
    out = dict(ftp_pasv=ftp_pasv, ftp_act=ftp_act, ftps=ftps, ftp_nat=ftp_nat, sftp=sftp, tftp=t, delta=dl,
               pasv_port=p[4] * 256 + p[5], content_len=len(CONTENT))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
