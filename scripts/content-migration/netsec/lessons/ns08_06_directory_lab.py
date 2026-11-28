"""Lab 08/06: LDAP, SMB i NFS.

1. Minimalny serwer LDAPv3 (RFC 4511, BER: BindRequest, SearchRequest z filtrami and/or/equality/substrings/present,
   SearchResultEntry/Done, Unbind) i klient JNDI w Javie (wbudowany w JDK):
   - simple bind przez rejestrujący proxy: DN i hasło jawnie w bajtach,
   - LDAPS (TLS od początku) przez ten sam proxy: hasło niewidoczne,
   - wstrzyknięcie filtru: "(uid=" + wejście + ")" z wejściem "*" zwraca wszystkich; search(filtr z {0}, args) escapuje,
   - „unauthenticated bind” (DN + puste hasło) kończy się sukcesem — logowanie „bind się udał = hasło dobre” jest dziurawe.
2. SMB: prawdziwe SMB2 NEGOTIATE do lokalnego serwera Windows (127.0.0.1:445, jeśli działa): wynegocjowany dialekt,
   wymóg podpisywania; próba SMBv1 (oczekiwane odrzucenie).
3. NFS: poświadczenie RPC AUTH_SYS (RFC 5531) — klient sam deklaruje uid/gid; root_squash.
Uruchom: python -I ns08_06_directory_lab.py [--json]   (openssl, JDK 17+ z keytool)
"""
import json
import os
import shutil
import socket
import ssl
import struct
import subprocess
import sys
import tempfile
import threading
import time

JDK = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
JAVA, KEYTOOL = (os.path.join(JDK, "bin", n) for n in ("java", "keytool"))
BASE = "ou=people,dc=atlas,dc=test"
DIRECTORY = [
    {"dn": f"uid=ola,{BASE}", "uid": "ola", "cn": "Ola Nowak", "mail": "ola@atlas.test", "objectClass": "person", "memberOf": "cn=devs,dc=atlas,dc=test", "pw": "Ola#2026"},
    {"dn": f"uid=jan,{BASE}", "uid": "jan", "cn": "Jan Kowalski", "mail": "jan@atlas.test", "objectClass": "person", "memberOf": "cn=admins,dc=atlas,dc=test", "pw": "Jan#2026"},
    {"dn": f"uid=ewa,{BASE}", "uid": "ewa", "cn": "Ewa Wiśniewska", "mail": "ewa@atlas.test", "objectClass": "person", "memberOf": "cn=finance,dc=atlas,dc=test", "pw": "Ewa#2026"},
    {"dn": f"uid=svc-app,{BASE}", "uid": "svc-app", "cn": "App Service", "mail": "", "objectClass": "person", "memberOf": "cn=services,dc=atlas,dc=test", "pw": "Svc#Bind2026"},
]


# ---------- BER ----------
def ber_len(n):
    if n < 128:
        return bytes([n])
    b = n.to_bytes((n.bit_length() + 7) // 8, "big")
    return bytes([0x80 | len(b)]) + b


def tlv(tag, val):
    return bytes([tag]) + ber_len(len(val)) + val


def ber_int(tag, v):
    b = v.to_bytes(max(1, (v.bit_length() + 8) // 8), "big", signed=True)
    return tlv(tag, b)


def read_tlv(buf, i):
    tag = buf[i]; i += 1
    l = buf[i]; i += 1
    if l & 0x80:
        n = l & 0x7f; l = int.from_bytes(buf[i:i + n], "big"); i += n
    return tag, buf[i:i + l], i + l


def children(val):
    i, out = 0, []
    while i < len(val):
        t, v, i = read_tlv(val, i); out.append((t, v))
    return out


def recv_msg(sock):
    head = b""
    while len(head) < 2:
        x = sock.recv(2 - len(head))
        if not x:
            return None
        head += x
    l = head[1]; extra = b""
    if l & 0x80:
        n = l & 0x7f
        while len(extra) < n:
            extra += sock.recv(n - len(extra))
        l = int.from_bytes(extra, "big")
    body = b""
    while len(body) < l:
        x = sock.recv(l - len(body))
        if not x:
            return None
        body += x
    return head + extra + body


def match(f, e):
    t, v = f
    if t == 0xa0:
        return all(match(c, e) for c in children(v))
    if t == 0xa1:
        return any(match(c, e) for c in children(v))
    if t == 0xa2:
        return not match(children(v)[0], e)
    if t == 0xa3:
        (_, a), (_, val) = children(v)
        return e.get(a.decode(), "").lower() == val.decode().lower()
    if t == 0x87:
        return bool(e.get(v.decode()))
    if t == 0xa4:
        (_, a), (_, subs) = children(v)
        s = e.get(a.decode(), "").lower(); pos = 0
        for st, sv in children(subs):
            sv = sv.decode().lower()
            if st == 0x80:
                if not s.startswith(sv):
                    return False
                pos = len(sv)
            elif st == 0x81:
                j = s.find(sv, pos)
                if j < 0:
                    return False
                pos = j + len(sv)
            elif st == 0x82:
                if not s.endswith(sv) or len(s) - len(sv) < pos:
                    return False
        return True
    return False


class MiniLdap:
    def __init__(self, ctx=None):
        self.ctx = ctx
        self.s = socket.socket(); self.s.bind(("127.0.0.1", 0)); self.s.listen(8)
        self.log, self.filters = [], []
        threading.Thread(target=self.run, daemon=True).start()

    def run(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            threading.Thread(target=self.session, args=(c,), daemon=True).start()

    def result(self, mid, app, code, msg=""):
        return tlv(0x30, ber_int(0x02, mid) + tlv(app, ber_int(0x0a, code) + tlv(0x04, b"") + tlv(0x04, msg.encode())))

    def session(self, c):
        try:
            if self.ctx:
                c = self.ctx.wrap_socket(c, server_side=True)
            while True:
                m = recv_msg(c)
                if not m:
                    break
                _, body, _ = read_tlv(m, 0)
                parts = children(body)
                mid = int.from_bytes(parts[0][1], "big"); op, ov = parts[1]
                if op == 0x60:  # BindRequest
                    ver, name, auth = children(ov)
                    dn, pw = name[1].decode(), auth[1].decode()
                    self.log.append(("bind", dn, "empty" if not pw else "password"))
                    if not dn and not pw:
                        code = 0                              # anonymous
                    elif dn and not pw:
                        code = 0                              # unauthenticated bind (RFC 4513 §5.1.2) — serwer na to pozwala
                    else:
                        u = next((e for e in DIRECTORY if e["dn"].lower() == dn.lower()), None)
                        code = 0 if u and u["pw"] == pw else 49  # invalidCredentials
                    c.sendall(self.result(mid, 0x61, code))
                elif op == 0x63:  # SearchRequest
                    ch = children(ov)
                    flt = ch[6]
                    self.filters.append(flt[0])
                    n = 0
                    for e in DIRECTORY:
                        if match(flt, e):
                            attrs = b"".join(tlv(0x30, tlv(0x04, k.encode()) + tlv(0x31, tlv(0x04, e[k].encode())))
                                             for k in ("uid", "cn", "mail", "memberOf") if e[k])
                            c.sendall(tlv(0x30, ber_int(0x02, mid) + tlv(0x64, tlv(0x04, e["dn"].encode()) + tlv(0x30, attrs))))
                            n += 1
                    self.log.append(("search", n))
                    c.sendall(self.result(mid, 0x65, 0))
                elif op == 0x42:  # Unbind
                    break
                else:
                    self.log.append(("op", hex(op)))
        except (OSError, ssl.SSLError, IndexError):
            pass
        finally:
            try:
                c.close()
            except OSError:
                pass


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
                self.data += x; b.sendall(x)
        except OSError:
            pass
        finally:
            try:
                b.shutdown(socket.SHUT_WR)
            except OSError:
                pass


JAVA_SRC = r'''
import javax.naming.*;
import javax.naming.directory.*;
import java.util.*;
public class LdapLab {
  static DirContext ctx(String url, String dn, String pw) throws NamingException {
    var env = new Hashtable<String, Object>();
    env.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.ldap.LdapCtxFactory");
    env.put(Context.PROVIDER_URL, url);
    env.put(Context.SECURITY_AUTHENTICATION, "simple");
    env.put(Context.SECURITY_PRINCIPAL, dn);
    env.put(Context.SECURITY_CREDENTIALS, pw);
    env.put("com.sun.jndi.ldap.connect.timeout", "3000");
    return new InitialDirContext(env);
  }
  static List<String> uids(NamingEnumeration<SearchResult> r) throws NamingException {
    var out = new ArrayList<String>();
    while (r.hasMore()) out.add((String) r.next().getAttributes().get("uid").get());
    return out;
  }
  static String login(String url, String uid, String pw) {
    try { ctx(url, "uid=" + uid + ",ou=people,dc=atlas,dc=test", pw).close(); return "OK"; }
    catch (AuthenticationException e) { return "FAIL"; }
    catch (NamingException e) { return "ERR " + e.getClass().getSimpleName(); }
  }
  public static void main(String[] a) throws Exception {
    String url = a[0], base = "ou=people,dc=atlas,dc=test";
    var sc = new SearchControls(); sc.setSearchScope(SearchControls.SUBTREE_SCOPE); sc.setReturningAttributes(new String[]{"uid", "cn", "mail"});
    var c = ctx(url, "uid=svc-app," + base, "Svc#Bind2026");
    System.out.println("normal " + uids(c.search(base, "(&(uid=" + "ola" + ")(objectClass=person))", sc)));
    System.out.println("injected " + uids(c.search(base, "(&(uid=" + "*" + ")(objectClass=person))", sc)));
    System.out.println("escaped " + uids(c.search(base, "(&(uid={0})(objectClass=person))", new Object[]{"*"}, sc)));
    System.out.println("prefix " + uids(c.search(base, "(&(uid=" + "e*" + ")(objectClass=person))", sc)));
    c.close();
    System.out.println("login_good " + login(url, "ola", "Ola#2026"));
    System.out.println("login_bad " + login(url, "ola", "zle"));
    System.out.println("login_empty " + login(url, "ola", ""));
  }
}
'''


def run_java(d, url, extra=()):
    src = os.path.join(d, "LdapLab.java")
    if not os.path.exists(src):
        open(src, "w", encoding="utf-8").write(JAVA_SRC)
    r = subprocess.run([JAVA, "-Dstdout.encoding=UTF-8", *extra, src, url], capture_output=True, text=True, timeout=120)
    out = {}
    for line in r.stdout.splitlines():
        k, _, v = line.partition(" "); out[k] = v
    if not out:
        raise RuntimeError(r.stderr[-800:])
    return out


# ---------- SMB ----------
def smb2_negotiate(dialects, port=445):
    hdr = b"\xfeSMB" + struct.pack("<HHIHHIIQIIQ16s", 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, b"\0" * 16)
    body = bytearray(struct.pack("<HHHHI16sIHH", 36, len(dialects), 1, 0, 0x7f, os.urandom(16), 0, 0, 0)
                     + b"".join(struct.pack("<H", x) for x in dialects))
    if 0x0311 in dialects:
        off = 64 + len(body); pad = (8 - off % 8) % 8; body += b"\0" * pad
        struct.pack_into("<IHH", body, 28, off + pad, 2, 0)
        c1 = struct.pack("<HHI", 1, 38, 0) + struct.pack("<HHH", 1, 32, 1) + os.urandom(32); c1 += b"\0" * ((8 - len(c1) % 8) % 8)
        c2 = struct.pack("<HHI", 2, 10, 0) + struct.pack("<HHHHH", 4, 4, 3, 2, 1)
        body += c1 + c2
    msg = hdr + bytes(body)
    with socket.create_connection(("127.0.0.1", port), timeout=3) as s:
        s.sendall(struct.pack(">I", len(msg)) + msg)
        r = s.recv(65536)
    b = r[68:]
    sec, dia = struct.unpack("<HH", b[2:6])
    cipher = None
    if dia == 0x0311:
        ctx_cnt = struct.unpack("<H", b[6:8])[0]; ctx_off = struct.unpack("<I", b[60:64])[0]
        i = ctx_off - 64
        for _ in range(ctx_cnt):
            t, l = struct.unpack("<HH", b[i:i + 4])
            if t == 2:
                cipher = {1: "AES-128-CCM", 2: "AES-128-GCM", 3: "AES-256-CCM", 4: "AES-256-GCM"}[struct.unpack("<H", b[i + 10:i + 12])[0]]
            i += 8 + l; i += (8 - i % 8) % 8
    return dict(status=hex(struct.unpack("<I", r[12:16])[0]), dialect=f"{dia >> 8}.{(dia >> 4) & 0xf}.{dia & 0xf}",
                signing_enabled=bool(sec & 1), signing_required=bool(sec & 2), cipher=cipher)


def smb1_probe(port=445):
    pkt = b"\xffSMB" + bytes([0x72]) + bytes(4) + bytes([0x18]) + struct.pack("<H", 0xc853) + bytes(12) + b"\xff\xff" + bytes(6)
    dial = b"\x02NT LM 0.12\0"
    pkt += b"\0" + struct.pack("<H", len(dial)) + dial
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=3) as s:
            s.sendall(struct.pack(">I", len(pkt)) + pkt)
            r = s.recv(1024)
        if not r:
            return "connection closed (SMBv1 wyłączony)"
        return "SMB1" if r[4:8] == b"\xffSMB" else ("SMB2 response" if r[4:8] == b"\xfeSMB" else "inna odpowiedź")
    except OSError as e:
        return "connection reset (SMBv1 wyłączony)" if isinstance(e, ConnectionResetError) else type(e).__name__


def smb_section():
    try:
        socket.create_connection(("127.0.0.1", 445), timeout=1).close()
    except OSError:
        return None
    return dict(best=smb2_negotiate([0x0202, 0x0210, 0x0300, 0x0302, 0x0311]), only202=smb2_negotiate([0x0202]), smb1=smb1_probe())


# ---------- NFS AUTH_SYS ----------
def auth_sys(uid, gid, machine="laptop-ola", gids=()):
    m = machine.encode(); m += b"\0" * ((4 - len(m) % 4) % 4)
    body = struct.pack(">I", int(time.time())) + struct.pack(">I", len(machine)) + m + struct.pack(">II", uid, gid) + struct.pack(">I", len(gids)) + b"".join(struct.pack(">I", g) for g in gids)
    return struct.pack(">II", 1, len(body)) + body   # flavor AUTH_SYS = 1


def squash(uid, gid, root_squash=True):
    return (65534, 65534) if root_squash and uid == 0 else (uid, gid)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns0806-")
    try:
        k, c = os.path.join(d, "k.pem"), os.path.join(d, "c.pem")
        subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", k, "-out", c,
                        "-days", "2", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost"], check=True, capture_output=True)
        ts = os.path.join(d, "trust.p12")
        subprocess.run([KEYTOOL, "-importcert", "-noprompt", "-alias", "ldap", "-file", c, "-keystore", ts, "-storepass", "changeit", "-storetype", "PKCS12"],
                       check=True, capture_output=True)
        plain = MiniLdap(); rec = Recorder(plain.s.getsockname())
        jp = run_java(d, f"ldap://127.0.0.1:{rec.s.getsockname()[1]}"); time.sleep(0.3)
        pdata = bytes(rec.data)
        sctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); sctx.load_cert_chain(c, k)
        tls = MiniLdap(sctx); rec2 = Recorder(tls.s.getsockname())
        jt = run_java(d, f"ldaps://localhost:{rec2.s.getsockname()[1]}", ("-Djavax.net.ssl.trustStore=" + ts, "-Djavax.net.ssl.trustStorePassword=changeit")); time.sleep(0.3)
        tdata = bytes(rec2.data)
    finally:
        shutil.rmtree(d, ignore_errors=True)
    smb = smb_section()
    cred_root, cred_ola = auth_sys(0, 0), auth_sys(1001, 1001, gids=(1001, 27))
    assert jp == jt
    assert jp["normal"] == "[ola]" and jp["injected"] == "[ola, jan, ewa, svc-app]" and jp["escaped"] == "[]" and jp["prefix"] == "[ewa]"
    assert jp["login_good"] == "OK" and jp["login_bad"] == "FAIL"
    assert b"Svc#Bind2026" in pdata and b"Ola#2026" in pdata and b"Svc#Bind2026" not in tdata and b"uid=svc-app" not in tdata
    empty_bind = [x for x in plain.log if x[0] == "bind" and x[2] == "empty"]
    if smb:
        assert smb["best"]["status"] == "0x0"
    out = dict(java=jp, ldap_plain=dict(bytes=len(pdata), password_visible=True, dn_visible=b"uid=svc-app" in pdata),
               ldaps=dict(bytes=len(tdata), password_visible=False), server_log=[list(x) for x in plain.log],
               empty_bind=[list(x) for x in empty_bind], smb=smb,
               nfs=dict(auth_sys_root=cred_root.hex(), auth_sys_ola=cred_ola.hex(), root_squashed=list(squash(0, 0)),
                        no_squash=list(squash(0, 0, False)), ola=list(squash(1001, 1001))))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
