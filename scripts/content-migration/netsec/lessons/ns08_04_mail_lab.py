"""Lab 08/04: poczta — SMTP (submission z STARTTLS i AUTH, 465 z TLS od początku), IMAP i POP3.

1. Minimalny serwer SMTP (RFC 5321: EHLO, STARTTLS z RFC 3207, AUTH PLAIN z RFC 4954, MAIL FROM, RCPT TO,
   DATA z dot-stuffingiem) i klient smtplib przez rejestrujący proxy:
   - AUTH PLAIN bez TLS: base64 w przechwyceniu dekoduje się do hasła,
   - STARTTLS na 587-podobnym porcie: hasło i treść niewidoczne, jawne tylko EHLO i STARTTLS,
   - TLS od pierwszego bajtu (jak 465): nic czytelnego,
   - koperta (MAIL FROM) różna od nagłówka From:,
   - „STARTTLS stripping”: serwer (lub atakujący) nie ogłasza STARTTLS, a oportunistyczny klient wysyła jawnie.
2. Minimalny serwer POP3 (RFC 1939) i IMAP4rev1 (RFC 3501, podzbiór) z klientami poplib i imaplib.
3. Kolejność dostarczania wg rekordów MX (priorytet) i kody odpowiedzi SMTP (2xx/4xx/5xx).
Uruchom: python -I ns08_04_mail_lab.py [--json]   (wymaga openssl do certyfikatu testowego)
"""
import base64
import email
import email.utils
import imaplib
import json
import os
import poplib
import shutil
import smtplib
import socket
import ssl
import subprocess
import sys
import tempfile
import threading
import time
from email.message import EmailMessage

PASSWORD = "Mail#Haslo2026"
BODY_SECRET = "Kod resetu: 731942"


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

    @property
    def text(self):
        return bytes(self.data).decode(errors="replace")


class MiniSmtp:
    def __init__(self, ctx, implicit=False, offer_starttls=True, require_tls_for_auth=False):
        self.ctx, self.implicit, self.offer, self.req = ctx, implicit, offer_starttls, require_tls_for_auth
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(4)
        self.messages, self.log, self.auth_user = [], [], None
        threading.Thread(target=self.run, daemon=True).start()

    def run(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            threading.Thread(target=self.session, args=(c,), daemon=True).start()

    def session(self, c):
        tls = False
        if self.implicit:
            c = self.ctx.wrap_socket(c, server_side=True); tls = True
        f = c.makefile("rwb")

        def send(x):
            f.write((x + "\r\n").encode()); f.flush()
        send("220 mx.atlas.test ESMTP")
        env_from, rcpts = None, []
        while True:
            line = f.readline()
            if not line:
                break
            line = line.decode().rstrip("\r\n")
            cmd = line.split(" ", 1)[0].upper()
            self.log.append(cmd)
            if cmd in ("EHLO", "HELO"):
                ext = ["250-mx.atlas.test", "250-SIZE 10485760", "250-8BITMIME"]
                if self.offer and not tls and self.ctx:
                    ext.append("250-STARTTLS")
                ext.append("250 AUTH PLAIN")
                for e in ext:
                    send(e)
            elif cmd == "STARTTLS":
                send("220 2.0.0 Ready to start TLS"); f.close()
                c = self.ctx.wrap_socket(c, server_side=True); f = c.makefile("rwb"); tls = True
                env_from, rcpts = None, []
            elif cmd == "AUTH":
                if self.req and not tls:
                    send("538 5.7.11 Encryption required for requested authentication mechanism"); continue
                blob = base64.b64decode(line.split()[2]).split(b"\0")
                self.auth_user = blob[1].decode()
                send("235 2.7.0 Authentication successful" if blob[2].decode() == PASSWORD else "535 5.7.8 Authentication credentials invalid")
            elif cmd == "MAIL":
                env_from = line.split(":", 1)[1].strip().split()[0].strip("<>"); send("250 2.1.0 Ok")
            elif cmd == "RCPT":
                addr = line.split(":", 1)[1].strip().strip("<>")
                if addr.endswith("@atlas.test"):
                    rcpts.append(addr); send("250 2.1.5 Ok")
                elif addr.endswith("@full.test"):
                    send("452 4.2.2 Mailbox full, try later")
                else:
                    send("550 5.1.1 User unknown / relay denied")
            elif cmd == "DATA":
                send("354 End data with <CR><LF>.<CR><LF>")
                raw = []
                while True:
                    l = f.readline()
                    if l in (b".\r\n", b".\n"):
                        break
                    raw.append(l[1:] if l.startswith(b"..") else l)  # usunięcie dot-stuffingu
                self.messages.append(dict(env_from=env_from, rcpts=list(rcpts), raw=b"".join(raw), tls=tls))
                send("250 2.0.0 Ok: queued as A1B2C3")
            elif cmd == "RSET":
                env_from, rcpts = None, []; send("250 Ok")
            elif cmd == "QUIT":
                send("221 2.0.0 Bye"); break
            else:
                send("502 5.5.2 Command not recognized")
        try:
            c.close()
        except OSError:
            pass


def msg(from_hdr, to, subject, body):
    m = EmailMessage()
    m["From"], m["To"], m["Subject"] = from_hdr, to, subject
    m["Date"] = email.utils.formatdate(localtime=False)
    m["Message-ID"] = email.utils.make_msgid(domain="atlas.test")
    m.set_content(body)
    return m


def send_mail(srv, mode, cafile, envelope_from="noreply@atlas.test", from_hdr="Atlas <noreply@atlas.test>", body=None):
    rec = Recorder(srv.s.getsockname())
    host, port = rec.s.getsockname()
    ctx = ssl.create_default_context(cafile=cafile); ctx.check_hostname = False
    m = msg(from_hdr, "ola@atlas.test", "Reset hasła", body or BODY_SECRET + "\n.linia zaczynająca się od kropki\n")
    if mode == "implicit":
        s = smtplib.SMTP_SSL(host, port, context=ctx, timeout=5)
    else:
        s = smtplib.SMTP(host, port, timeout=5)
    s.ehlo("app.atlas.test")
    starttls_used = False
    if mode == "starttls" and s.has_extn("starttls"):
        s.starttls(context=ctx); s.ehlo("app.atlas.test"); starttls_used = True
    elif mode == "opportunistic" and s.has_extn("starttls"):
        s.starttls(context=ctx); s.ehlo("app.atlas.test"); starttls_used = True
    auth_error = None
    try:
        s.login("app@atlas.test", PASSWORD)
    except smtplib.SMTPException as e:
        auth_error = str(e.smtp_code) if hasattr(e, "smtp_code") else type(e).__name__
    refused = {}
    if not auth_error:
        refused = s.send_message(m, from_addr=envelope_from, to_addrs=["ola@atlas.test"])
    s.quit(); time.sleep(0.2)
    t = rec.text
    plain_blob = None
    for line in t.split("\r\n"):
        if line.startswith("AUTH PLAIN "):
            plain_blob = line.split()[2]
    return dict(password_visible=PASSWORD in t, body_visible=BODY_SECRET in t, plain_blob=plain_blob,
                decoded=base64.b64decode(plain_blob).replace(b"\0", b"|").decode() if plain_blob else None,
                starttls=starttls_used, auth_error=auth_error, refused=refused, bytes=len(rec.data),
                visible_cmds=[x.split(" ")[0] for x in t.split("\r\n") if x[:4].upper() in ("EHLO", "STAR", "AUTH", "MAIL", "RCPT", "DATA")])


def rcpt_codes(srv):
    s = smtplib.SMTP(*srv.s.getsockname(), timeout=5); s.ehlo("relay.test")
    s.mail("x@spam.test")
    out = {a: s.rcpt(a)[0] for a in ("ola@atlas.test", "kto@full.test", "ofiara@gdzie-indziej.test")}
    s.quit()
    return out


# ---------- POP3 i IMAP ----------
STORE = [b"From: Bank <no-reply@bank.test>\r\nSubject: Wyciag\r\n\r\nSaldo 1200.00\r\n",
         b"From: Ola <ola@atlas.test>\r\nSubject: Spotkanie\r\n\r\nJutro 10:00\r\n"]


def pop3_server():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)
    state = dict(deleted=set(), log=[])

    def run():
        c, _ = s.accept(); f = c.makefile("rwb")

        def send(x):
            f.write((x + "\r\n").encode()); f.flush()
        send("+OK POP3 ready")
        while True:
            l = f.readline().decode().strip()
            if not l:
                break
            cmd, *a = l.split(); cmd = cmd.upper(); state["log"].append(cmd)
            if cmd in ("USER", "PASS"):
                send("+OK")
            elif cmd == "STAT":
                live = [i for i in range(len(STORE)) if i not in state["deleted"]]
                send(f"+OK {len(live)} {sum(len(STORE[i]) for i in live)}")
            elif cmd == "RETR":
                m = STORE[int(a[0]) - 1]; send(f"+OK {len(m)} octets"); f.write(m + b".\r\n"); f.flush()
            elif cmd == "DELE":
                state["deleted"].add(int(a[0]) - 1); send("+OK deleted")
            elif cmd == "QUIT":
                send("+OK bye"); break
            else:
                send("-ERR")
        c.close()
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname(), state


def imap_server():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)
    state = dict(log=[], flags={1: set(), 2: set()})

    def run():
        c, _ = s.accept(); f = c.makefile("rwb")

        def send(x):
            f.write((x + "\r\n").encode()); f.flush()
        send("* OK [CAPABILITY IMAP4rev1 IDLE] ready")
        while True:
            l = f.readline().decode().strip()
            if not l:
                break
            tag, cmd, *rest = l.split(" ", 2); cmd = cmd.upper(); state["log"].append(cmd)
            arg = rest[0] if rest else ""
            if cmd == "CAPABILITY":
                send("* CAPABILITY IMAP4rev1 IDLE"); send(f"{tag} OK completed")
            elif cmd == "LOGIN":
                send(f"{tag} OK LOGIN completed")
            elif cmd == "SELECT":
                send(f"* {len(STORE)} EXISTS"); send("* FLAGS (\\Seen \\Deleted)"); send(f"{tag} OK [READ-WRITE] SELECT completed")
            elif cmd == "SEARCH":
                ids = [str(i) for i in (1, 2) if "\\Seen" not in state["flags"][i]]
                send("* SEARCH " + " ".join(ids)); send(f"{tag} OK completed")
            elif cmd == "FETCH":
                n = int(arg.split()[0]); m = STORE[n - 1]
                if "PEEK" not in arg.upper():
                    state["flags"][n].add("\\Seen")
                f.write(f"* {n} FETCH (BODY[] {{{len(m)}}}\r\n".encode() + m + b")\r\n"); f.flush(); send(f"{tag} OK completed")
            elif cmd == "LOGOUT":
                send("* BYE"); send(f"{tag} OK completed"); break
            else:
                send(f"{tag} BAD")
        c.close()
    threading.Thread(target=run, daemon=True).start()
    return s.getsockname(), state


def pop3_demo():
    addr, st = pop3_server()
    p = poplib.POP3(*addr, timeout=5); p.user("ola"); p.pass_(PASSWORD)
    count, size = p.stat(); _, lines, _ = p.retr(1); p.dele(1); p.quit(); time.sleep(0.1)
    return dict(count=count, size=size, first_subject=email.message_from_bytes(b"\r\n".join(lines))["Subject"], log=st["log"], deleted=sorted(st["deleted"]))


def imap_demo():
    addr, st = imap_server()
    m = imaplib.IMAP4(*addr, timeout=5); m.login("ola", PASSWORD); m.select("INBOX")
    _, unseen1 = m.search(None, "UNSEEN")
    _, data = m.fetch("2", "(BODY[])")
    _, unseen2 = m.search(None, "UNSEEN")
    m.logout()
    return dict(unseen_before=unseen1[0].decode().split(), unseen_after=unseen2[0].decode().split(),
                subject=email.message_from_bytes(data[0][1])["Subject"], log=st["log"], kept=len(STORE))


def mx_order(records):
    return [h for p, h in sorted(records)]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0804-")
    try:
        k, c = os.path.join(d, "k.pem"), os.path.join(d, "c.pem")
        subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", k, "-out", c,
                        "-days", "2", "-subj", "/CN=smtp.atlas.test", "-addext", "subjectAltName=DNS:smtp.atlas.test"], check=True, capture_output=True)
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(c, k)
        plain_srv = MiniSmtp(ctx, offer_starttls=False)
        plain = send_mail(plain_srv, "plain", c)
        sub_srv = MiniSmtp(ctx, require_tls_for_auth=True)
        sub = send_mail(sub_srv, "starttls", c)
        imp_srv = MiniSmtp(ctx, implicit=True)
        imp = send_mail(imp_srv, "implicit", c)
        strip_srv = MiniSmtp(ctx, offer_starttls=False)
        stripped = send_mail(strip_srv, "opportunistic", c)
        req_srv = MiniSmtp(ctx, offer_starttls=False, require_tls_for_auth=True)
        required = send_mail(req_srv, "plain", c)
        spoof_srv = MiniSmtp(ctx)
        spoof = send_mail(spoof_srv, "starttls", c, envelope_from="bounces+u123@mailer.example", from_hdr="Prezes Atlas <prezes@atlas.test>")
        codes = rcpt_codes(MiniSmtp(ctx))
    finally:
        shutil.rmtree(d, ignore_errors=True)
    sm = spoof_srv.messages[0]
    hdr_from = email.message_from_bytes(sm["raw"])["From"]
    delivered = sub_srv.messages[0]["raw"].decode()
    pop, imap = pop3_demo(), imap_demo()
    mx = mx_order([(20, "mx2.atlas.test"), (10, "mx1.atlas.test"), (30, "backup.provider.test")])
    assert plain["password_visible"] is False and plain["decoded"] == "|app@atlas.test|" + PASSWORD and plain["body_visible"]
    assert sub["starttls"] and not sub["password_visible"] and not sub["body_visible"] and sub["plain_blob"] is None
    assert imp["bytes"] > 0 and not imp["body_visible"] and imp["plain_blob"] is None
    assert not stripped["starttls"] and stripped["body_visible"] and stripped["plain_blob"]
    assert required["auth_error"] == "538"
    assert sm["env_from"] == "bounces+u123@mailer.example" and "prezes@atlas.test" in hdr_from
    assert ".linia" in delivered and "\n..linia" not in delivered
    assert codes == {"ola@atlas.test": 250, "kto@full.test": 452, "ofiara@gdzie-indziej.test": 550}
    assert pop["count"] == 2 and pop["deleted"] == [0] and imap["unseen_before"] == ["1", "2"] and imap["unseen_after"] == ["1"]
    out = dict(plain=plain, submission=sub, implicit=imp, stripped=stripped, required=required,
               spoof=dict(env_from=sm["env_from"], header_from=hdr_from), dot_ok=True, rcpt_codes=codes,
               pop3=pop, imap=imap, mx=mx, server_cmds=sub_srv.log)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
