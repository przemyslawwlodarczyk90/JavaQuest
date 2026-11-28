"""Lab 09/04: Wireshark/tshark dla zaawansowanych — odszyfrowanie HTTPS aplikacji Java kluczami z SSLKEYLOGFILE.

1. Kontener srv (netsec-ns09:2): certyfikat dla nazwy „srv”, serwer HTTPS w Pythonie zapisujący klucze sesji TLS
   (SSLContext.keylog_filename — format NSS Key Log), tcpdump zapisujący ruch na 8443.
2. Kontener klienta eclipse-temurin:25-jdk-alpine: program Java (HttpClient) z truststore z keytool wysyła
   GET /api/orders/A-1001 z nagłówkiem Authorization i POST /api/payments z JSON-em.
3. tshark bez kluczy: tylko rekordy TLS (Application Data), SNI, wersja; tshark z kluczami
   (-o tls.keylog_file): metody, URI, nagłówki i treść; Decode As (-d tcp.port==8443,tls); statystyki
   (-z io,phs, -z conv,tcp, -z http,tree); Follow TLS stream.
Uruchom: python -I ns09_04_wireshark_lab.py [--json]   (Docker; obrazy netsec-ns09:2 i eclipse-temurin:25-jdk-alpine)
"""
import base64
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, ensure_image  # noqa: E402

NET, SRV, JDK = "ns0904", "srv", "eclipse-temurin:25-jdk-alpine"

SERVER = r'''
import http.server, ssl, json
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def reply(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        self.reply(200, {"orderId": "A-1001", "status": "PAID", "amount": "48500.00"})
    def do_POST(self):
        n = int(self.headers["Content-Length"]); self.rfile.read(n)
        self.reply(201, {"paymentId": "P-77", "status": "ACCEPTED"})
    def log_message(self, *a): pass
ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain("/tmp/c.pem", "/tmp/k.pem")
ctx.keylog_filename = "/tmp/keys.log"
s = http.server.ThreadingHTTPServer(("0.0.0.0", 8443), H)
s.socket = ctx.wrap_socket(s.socket, server_side=True)
s.serve_forever()
'''

CLIENT = r'''
import java.net.URI;
import java.net.http.*;
public class Main {
  public static void main(String[] a) throws Exception {
    var http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
    var get = HttpRequest.newBuilder(URI.create("https://srv:8443/api/orders/A-1001"))
        .header("Authorization", "Bearer eyJhbGciOiJIUzI1NiJ9.ZGVtbw.sig-7f3a").GET().build();
    System.out.println("GET " + http.send(get, HttpResponse.BodyHandlers.ofString()).statusCode());
    var post = HttpRequest.newBuilder(URI.create("https://srv:8443/api/payments"))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString("{\"orderId\":\"A-1001\",\"iban\":\"PL61109010140000071219812874\",\"amount\":\"48500.00\"}")).build();
    System.out.println("POST " + http.send(post, HttpResponse.BodyHandlers.ofString()).statusCode());
  }
}
'''


def sh(*a, check=True, timeout=180, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, input=inp)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:6]) + "\n" + o[-2000:])
    return o


def cleanup():
    sh("docker", "rm", "-f", SRV, check=False)
    sh("docker", "network", "rm", NET, check=False)


def ts(cmd):
    return sh("docker", "exec", SRV, "sh", "-c", cmd)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_image()
    cleanup()
    try:
        sh("docker", "network", "create", NET)
        sh("docker", "run", "-d", "--name", SRV, "--network", NET, "--cap-add", "NET_RAW", "--cap-add", "NET_ADMIN", IMAGE, "sleep", "300")
        srv_b64 = base64.b64encode(SERVER.encode()).decode()
        ts("openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout /tmp/k.pem -out /tmp/c.pem -days 2 "
           "-subj /CN=srv -addext subjectAltName=DNS:srv 2>/dev/null")
        ts(f"echo {srv_b64} | base64 -d > /tmp/srv.py")
        sh("docker", "exec", "-d", SRV, "sh", "-c", "tcpdump -i eth0 -nn -U -w /tmp/app.pcap tcp port 8443 2>/dev/null")
        sh("docker", "exec", "-d", SRV, "python3", "/tmp/srv.py")
        time.sleep(2)
        cert = ts("cat /tmp/c.pem")
        script = ("set -e; cd /tmp; echo '" + base64.b64encode(cert.encode()).decode() + "' | base64 -d > c.pem; "
                  "keytool -importcert -noprompt -alias srv -file c.pem -keystore ts.p12 -storepass changeit -storetype PKCS12 >/dev/null 2>&1; "
                  "echo '" + base64.b64encode(CLIENT.encode()).decode() + "' | base64 -d > Main.java; "
                  "java -Djavax.net.ssl.trustStore=ts.p12 -Djavax.net.ssl.trustStorePassword=changeit Main.java")
        jout = sh("docker", "run", "--rm", "--network", NET, JDK, "sh", "-c", script, timeout=240)
        time.sleep(1)
        ts("pkill -INT tcpdump; sleep 1")
        enc = ts("tshark -r /tmp/app.pcap -Y tls -T fields -e frame.number -e tls.record.content_type -e tls.handshake.type -e tls.record.opaque_type 2>/dev/null")
        sni = ts("tshark -r /tmp/app.pcap -Y 'tls.handshake.type==1' -T fields -e tls.handshake.extensions_server_name -e tls.handshake.extensions.supported_version -e tls.handshake.extensions_alpn_str 2>/dev/null").strip()
        nohttp = ts("tshark -r /tmp/app.pcap -Y http 2>/dev/null | wc -l").strip()
        K = "-o tls.keylog_file:/tmp/keys.log"
        reqs = ts(f"tshark -r /tmp/app.pcap {K} -Y http.request -T fields -e frame.number -e http.request.method -e http.request.uri -e http.authorization 2>/dev/null").strip()
        resps = ts(f"tshark -r /tmp/app.pcap {K} -Y http.response -T fields -e http.response.code -e http.content_type -e http.file_data 2>/dev/null").strip()
        post_body = ts(f"tshark -r /tmp/app.pcap {K} -Y 'http.request.method==\"POST\"' -T fields -e http.file_data 2>/dev/null").strip()
        ua = ts(f"tshark -r /tmp/app.pcap {K} -Y http.request -T fields -e http.user_agent 2>/dev/null").strip().splitlines()[0]
        cipher = ts(f"tshark -r /tmp/app.pcap -Y 'tls.handshake.type==2' -T fields -e tls.handshake.ciphersuite 2>/dev/null").strip()
        phs = ts(f"tshark -r /tmp/app.pcap {K} -q -z io,phs 2>/dev/null")
        conv = ts("tshark -r /tmp/app.pcap -q -z conv,tcp 2>/dev/null")
        tree = ts(f"tshark -r /tmp/app.pcap {K} -q -z http,tree 2>/dev/null")
        follow = ts(f"tshark -r /tmp/app.pcap {K} -q -z follow,tls,ascii,0 2>/dev/null")
        keylines = ts("cut -d' ' -f1 /tmp/keys.log | sort | uniq -c").strip()
        frames = ts("tshark -r /tmp/app.pcap 2>/dev/null | wc -l").strip()
        decode_as = ts("tshark -r /tmp/app.pcap -d tcp.port==8443,tls -Y tls -T fields -e frame.number 2>/dev/null | wc -l").strip()
    finally:
        cleanup()
    rows = [l.split("\t") for l in enc.splitlines() if "\t" in l]
    appdata = sum(1 for r in rows if len(r) > 3 and "23" in r[3].split(","))
    req = [l.split("\t") for l in reqs.splitlines()]
    resp = [l.split("\t") for l in resps.splitlines()]
    kl = {l.split()[1]: int(l.split()[0]) for l in keylines.splitlines()}
    phs_lines = [l.strip() for l in phs.splitlines() if "frames:" in l]
    conv_line = [l for l in conv.splitlines() if "<->" in l]
    follow_lines = [l for l in follow.splitlines() if l.startswith(("GET", "POST", "HTTP/1.1", "Authorization", "{"))]
    body = bytes.fromhex(post_body).decode() if re.fullmatch(r"[0-9a-f]+", post_body or "x") else post_body
    assert "GET 200" in jout and "POST 201" in jout
    assert nohttp == "0" and appdata >= 4
    assert [r[1] for r in req] == ["GET", "POST"] and req[0][2] == "/api/orders/A-1001" and "Bearer" in req[0][3]
    assert "PL61109010140000071219812874" in body and [r[0] for r in resp] == ["200", "201"]
    assert sni.split("\t")[0] == "srv" and "CLIENT_TRAFFIC_SECRET_0" in kl
    out = dict(java=jout.strip().splitlines()[-2:], frames=int(frames), tls_appdata=appdata, sni=sni.split("\t"), cipher=cipher,
               http_without_keys=int(nohttp), requests=req, responses=[r[:2] for r in resp], post_body=body, user_agent=ua,
               keylog=kl, phs=phs_lines[:8], conv=conv_line[:2], http_tree=[l.strip() for l in tree.splitlines() if l.strip()][:14],
               follow=follow_lines[:8], decode_as_tls=int(decode_as))
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
