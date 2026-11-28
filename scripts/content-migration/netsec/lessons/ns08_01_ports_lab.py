"""Lab 08/01: mapa portów i protokołów — tabela, analiza ss -tulpn i identyfikacja usług po banerach.

1. Tabela najważniejszych portów (Network+ N10-009): port, TCP/UDP, protokół, czy szyfrowany,
   bezpieczny zamiennik.
2. Parser syntetycznego wyjścia `ss -tulpn` z serwera: nazwanie usług, adres nasłuchu
   (wszystkie interfejsy czy localhost), protokoły bez szyfrowania wystawione na zewnątrz.
3. Prawdziwe gniazda: emulatory usług na losowych portach (SSH, SMTP, FTP, POP3, IMAP, HTTP,
   Redis, PostgreSQL, MySQL) i klasyfikator, który rozpoznaje protokół po pierwszych bajtach
   (serwer mówi pierwszy / klient mówi pierwszy), a nie po numerze portu.
Uruchom: python -I ns08_01_ports_lab.py [--json]
"""
import json
import socket
import struct
import sys
import threading
import time

PORTS = [  # port, transport, protokół, szyfrowany, bezpieczny zamiennik / uwaga
    (20, "TCP", "FTP (dane)", False, "SFTP/FTPS"), (21, "TCP", "FTP (sterowanie)", False, "SFTP (22) lub FTPS"),
    (22, "TCP", "SSH / SFTP / SCP", True, "—"), (23, "TCP", "Telnet", False, "SSH (22)"),
    (25, "TCP", "SMTP (MTA↔MTA)", False, "STARTTLS na 25, MTA-STS"), (53, "UDP/TCP", "DNS", False, "DoT 853, DoH 443"),
    (67, "UDP", "DHCP (serwer)", False, "DHCP snooping"), (68, "UDP", "DHCP (klient)", False, "—"),
    (69, "UDP", "TFTP", False, "SFTP/HTTPS tam, gdzie możliwe"), (80, "TCP", "HTTP", False, "HTTPS (443)"),
    (110, "TCP", "POP3", False, "POP3S (995)"), (123, "UDP", "NTP", False, "NTS (TCP 4460 + NTP)"),
    (143, "TCP", "IMAP", False, "IMAPS (993)"), (161, "UDP", "SNMP (zapytania)", False, "SNMPv3 authPriv"),
    (162, "UDP", "SNMP trap", False, "SNMPv3"), (389, "TCP/UDP", "LDAP", False, "LDAPS (636) lub StartTLS"),
    (443, "TCP/UDP", "HTTPS (UDP: HTTP/3)", True, "—"), (445, "TCP", "SMB", False, "SMB3 z szyfrowaniem, bez SMBv1"),
    (465, "TCP", "SMTP submission przez TLS", True, "—"), (514, "UDP", "syslog", False, "syslog TLS (6514)"),
    (587, "TCP", "SMTP submission (STARTTLS)", True, "—"), (636, "TCP", "LDAPS", True, "—"),
    (853, "TCP", "DNS over TLS", True, "—"), (993, "TCP", "IMAPS", True, "—"), (995, "TCP", "POP3S", True, "—"),
    (1433, "TCP", "Microsoft SQL Server", False, "TLS wymuszony"), (3306, "TCP", "MySQL/MariaDB", False, "require_secure_transport"),
    (3389, "TCP/UDP", "RDP", True, "tylko przez VPN/bramę"), (5432, "TCP", "PostgreSQL", False, "hostssl + sslmode=verify-full"),
    (5060, "UDP/TCP", "SIP", False, "SIP TLS (5061)"), (5061, "TCP", "SIP TLS", True, "—"), (6379, "TCP", "Redis", False, "TLS + AUTH/ACL"),
    (8080, "TCP", "HTTP alternatywny / aplikacje", False, "HTTPS"), (9092, "TCP", "Kafka", False, "SSL/SASL_SSL"),
    (1883, "TCP", "MQTT", False, "MQTT TLS (8883)"), (8883, "TCP", "MQTT TLS", True, "—"), (6514, "TCP", "syslog TLS", True, "—"),
]
BYPORT = {p[0]: p for p in PORTS}

SS = """Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0      0.0.0.0:123          0.0.0.0:*         users:(("chronyd",pid=612,fd=5))
udp   UNCONN 0      0      127.0.0.53%lo:53     0.0.0.0:*         users:(("systemd-resolve",pid=520,fd=13))
tcp   LISTEN 0      128    0.0.0.0:22           0.0.0.0:*         users:(("sshd",pid=901,fd=3))
tcp   LISTEN 0      100    0.0.0.0:25           0.0.0.0:*         users:(("master",pid=1203,fd=13))
tcp   LISTEN 0      4096   127.0.0.1:5432       0.0.0.0:*         users:(("postgres",pid=1410,fd=6))
tcp   LISTEN 0      511    0.0.0.0:6379         0.0.0.0:*         users:(("redis-server",pid=1502,fd=6))
tcp   LISTEN 0      100    *:8080               *:*               users:(("java",pid=2201,fd=48))
tcp   LISTEN 0      50     *:9090               *:*               users:(("java",pid=2201,fd=51))
tcp   LISTEN 0      4096   0.0.0.0:21           0.0.0.0:*         users:(("vsftpd",pid=1702,fd=3))
tcp   LISTEN 0      511    0.0.0.0:443          0.0.0.0:*         users:(("nginx",pid=1801,fd=7))
tcp   LISTEN 0      4096   *:5005               *:*               users:(("java",pid=2201,fd=12))
tcp   LISTEN 0      128    0.0.0.0:23           0.0.0.0:*         users:(("in.telnetd",pid=777,fd=3))"""


def parse_ss(text):
    rows = []
    for line in text.splitlines()[1:]:
        p = line.split()
        local, proc = p[4], p[6]
        addr, port = local.rsplit(":", 1)
        port = int(port)
        name = proc.split('"')[1]
        known = BYPORT.get(port)
        exposed = not (addr.startswith("127.") or "%lo" in addr)
        risk = []
        if known and not known[3] and exposed and port not in (123, 25):
            risk.append("protokół bez szyfrowania dostępny z sieci")
        if port == 5005:
            risk.append("port debugera JDWP — zdalne wykonanie kodu")
        if port == 6379 and exposed:
            risk.append("Redis na wszystkich interfejsach")
        if port == 23:
            risk.append("Telnet — hasła jawnym tekstem")
        rows.append(dict(netid=p[0], addr=addr, port=port, process=name, protocol=known[2] if known else "nieznany (aplikacja)",
                         exposed=exposed, risk=risk))
    return rows


# ---------- emulatory usług i klasyfikator ----------
def pg_server(conn):
    data = conn.recv(8)
    if len(data) == 8 and struct.unpack("!II", data) == (8, 80877103):  # SSLRequest
        conn.sendall(b"N")  # serwer bez TLS


def mysql_greeting():
    payload = b"\x0a" + b"8.0.36\x00" + struct.pack("<I", 12) + b"abcdefgh\x00" + b"\xff\xf7" + b"\x21" + b"\x02\x00" + b"\xff\x81" + b"\x15" + b"\x00" * 10 + b"ijklmnopqrst\x00" + b"caching_sha2_password\x00"
    return struct.pack("<I", len(payload))[:3] + b"\x00" + payload


BANNERS = {
    "SSH": lambda c: c.sendall(b"SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13\r\n"),
    "SMTP": lambda c: c.sendall(b"220 mail.atlas.test ESMTP Postfix\r\n"),
    "FTP": lambda c: c.sendall(b"220 (vsFTPd 3.0.5)\r\n"),
    "POP3": lambda c: c.sendall(b"+OK Dovecot ready.\r\n"),
    "IMAP": lambda c: c.sendall(b"* OK [CAPABILITY IMAP4rev1 STARTTLS] Dovecot ready.\r\n"),
    "MySQL": lambda c: c.sendall(mysql_greeting()),
    "HTTP": lambda c: (c.recv(1024), c.sendall(b"HTTP/1.1 200 OK\r\nServer: Apache-Coyote\r\nContent-Length: 0\r\n\r\n")),
    "Redis": lambda c: (c.recv(1024), c.sendall(b"-NOAUTH Authentication required.\r\n")),
    "PostgreSQL": pg_server,
}


def start(kind):
    s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(4)

    def run():
        while True:
            try:
                c, _ = s.accept()
            except OSError:
                return
            try:
                BANNERS[kind](c)
                time.sleep(0.2)
            except OSError:
                pass
            finally:
                c.close()
    threading.Thread(target=run, daemon=True).start()
    return s


def classify(port):
    """Najpierw słuchaj (serwer mówi pierwszy), potem próbuj sond klienta."""
    with socket.create_connection(("127.0.0.1", port), timeout=2) as c:
        c.settimeout(0.6)
        try:
            first = c.recv(256)
        except socket.timeout:
            first = b""
    if first:
        if first.startswith(b"SSH-"):
            return "SSH", "serwer", first.split(b"\r\n")[0].decode()
        if first.startswith(b"220") and b"SMTP" in first.upper():
            return "SMTP", "serwer", first.strip().decode()
        if first.startswith(b"220"):
            return "FTP", "serwer", first.strip().decode()
        if first.startswith(b"+OK"):
            return "POP3", "serwer", first.strip().decode()
        if first.startswith(b"* OK"):
            return "IMAP", "serwer", first.strip().decode()
        if len(first) > 5 and first[4] == 0x0a:
            ver = first[5:first.index(b"\x00", 5)].decode()
            return "MySQL", "serwer", f"protokół 10, wersja {ver}"
        return "nieznany", "serwer", first[:30].hex()
    with socket.create_connection(("127.0.0.1", port), timeout=2) as c:
        c.sendall(struct.pack("!II", 8, 80877103))
        c.settimeout(0.6)
        try:
            r = c.recv(16)
        except (socket.timeout, OSError):
            r = b""
    if r in (b"N", b"S"):
        return "PostgreSQL", "klient", f"odpowiedź na SSLRequest: {r.decode()} ({'TLS' if r == b'S' else 'bez TLS'})"
    with socket.create_connection(("127.0.0.1", port), timeout=2) as c:
        c.sendall(b"PING\r\n")
        c.settimeout(0.6)
        try:
            r = c.recv(64)
        except socket.timeout:
            r = b""
    if r.startswith((b"+PONG", b"-NOAUTH", b"-ERR")):
        return "Redis", "klient", r.strip().decode()
    with socket.create_connection(("127.0.0.1", port), timeout=2) as c:
        c.sendall(b"GET / HTTP/1.0\r\nHost: x\r\n\r\n")
        c.settimeout(0.6)
        try:
            r = c.recv(128)
        except socket.timeout:
            r = b""
    if r.startswith(b"HTTP/"):
        return "HTTP", "klient", r.split(b"\r\n")[0].decode()
    return "nieznany", "?", ""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rows = parse_ss(SS)
    servers = {k: start(k) for k in BANNERS}
    ident = {}
    for k, s in servers.items():
        proto, who, detail = classify(s.getsockname()[1])
        ident[k] = dict(port=s.getsockname()[1], detected=proto, speaks_first=who, detail=detail)
    for s in servers.values():
        s.close()
    assert all(v["detected"] == k for k, v in ident.items()), ident
    risky = [r for r in rows if r["risk"]]
    assert [r["port"] for r in risky] == [6379, 8080, 21, 5005, 23], [r["port"] for r in risky]
    out = dict(ports=[list(p) for p in PORTS], ss=rows, ident=ident, risky=[[r["port"], r["process"], r["risk"]] for r in risky],
               counts=dict(total=len(PORTS), encrypted=sum(1 for p in PORTS if p[3])))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    for r in rows:
        print(f"{r['netid']} {r['addr']:>15}:{r['port']:<5} {r['process']:16} {r['protocol']:28} {'z sieci' if r['exposed'] else 'lokalnie'} {r['risk']}")
    print()
    for k, v in ident.items():
        print(f"emulator {k:10} port {v['port']:<6} → {v['detected']:10} (mówi pierwszy: {v['speaks_first']}) {v['detail']}")
    print("RESULT: OK")


if __name__ == "__main__":
    main()
