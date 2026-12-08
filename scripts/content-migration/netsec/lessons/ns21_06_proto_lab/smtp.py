"""Lab 21/06: STARTTLS i pośrednik, który usuwa ofertę szyfrowania. Serwer SMTP (tylko EHLO/STARTTLS/AUTH), pośrednik
i dwaj klienci: oportunistyczny (szyfruj, jeśli można) oraz wymagający TLS. Wszystko na loopback kontenera."""
import base64
import json
import smtplib
import socket
import ssl
import threading
import time

ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain("/c.pem", "/k.pem")
wire = []


def server(c):
    f = c.makefile("rwb")
    tls = False
    f.write(b"220 mail.lab ESMTP\r\n"); f.flush()
    while line := f.readline():  # f zmienia się po STARTTLS
        cmd = line.strip().upper()
        if cmd.startswith(b"EHLO"):
            f.write(b"250-mail.lab\r\n" + (b"" if tls else b"250-STARTTLS\r\n") + b"250 AUTH PLAIN\r\n")
        elif cmd == b"STARTTLS":
            f.write(b"220 go\r\n"); f.flush()
            c = ctx.wrap_socket(c, server_side=True); f = c.makefile("rwb"); tls = True
            continue
        elif cmd.startswith(b"AUTH"):
            f.write(b"235 ok\r\n")
        else:
            f.write(b"250 ok\r\n")
        f.flush()
        if cmd == b"QUIT":
            return


def mitm(c):
    """Pośrednik na trasie: zapisuje bajty, a z oferty serwera wycina wiersz STARTTLS."""
    s = socket.create_connection(("127.0.0.1", 2525))

    def up():
        while d := c.recv(4096):
            wire.append(d); s.sendall(d)
        s.close()
    threading.Thread(target=up, daemon=True).start()
    try:
        while d := s.recv(4096):
            c.sendall(d.replace(b"250-STARTTLS\r\n", b"") if STRIP else d)
    except OSError:
        pass


def listen(port, fn):
    s = socket.create_server(("127.0.0.1", port))
    while True:
        c, _ = s.accept()
        threading.Thread(target=lambda c=c: guard(fn, c), daemon=True).start()


def guard(fn, c):
    try:
        fn(c)
    except (OSError, ValueError):
        pass


for p, fn in ((2525, server), (2526, mitm)):
    threading.Thread(target=listen, args=(p, fn), daemon=True).start()


def client(required):
    wire.clear()
    m = smtplib.SMTP("127.0.0.1", 2526, "lab", timeout=3)
    m.ehlo()
    try:
        if required or m.has_extn("starttls"):
            m._host = "mail.lab"  # nazwa sprawdzana w certyfikacie
            m.starttls(context=tls_client)
            m.ehlo()
        m.login("jan", "Haslo-labu-1")
        r = "zalogowano"
    except smtplib.SMTPException as e:
        r = "odmowa klienta: " + type(e).__name__
    raw = b"".join(wire)
    leaked = base64.b64encode(b"\0jan\0Haslo-labu-1") in raw
    m.close()
    return {"wynik": r, "haslo_jawne": leaked}


tls_client = ssl.create_default_context(cafile="/c.pem")
out = {}
time.sleep(0.3)
for STRIP in (False, True):
    for req in (False, True):
        out[("posrednik" if STRIP else "czysto") + ("_wymaga" if req else "_oportun")] = client(req)
print(json.dumps(out))
