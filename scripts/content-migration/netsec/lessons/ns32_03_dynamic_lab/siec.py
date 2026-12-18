"""Fałszywy internet: DNS odpowiada własnym adresem (poza nazwami z argumentów → NXDOMAIN), HTTP zapisuje żądania."""
import http.server, socket, socketserver, struct, sys, threading, time

JA, BRAK = socket.gethostbyname(socket.gethostname()), set(sys.argv[1:])
T0 = time.time()


class D(socketserver.BaseRequestHandler):
    def handle(self):
        q, s = self.request
        n, i = [], 12
        while q[i]:
            n.append(q[i + 1:i + 1 + q[i]].decode())
            i += q[i] + 1
        typ, nazwa = struct.unpack('>H', q[i + 1:i + 3])[0], '.'.join(n)
        jest = nazwa not in BRAK
        a = b'\xc0\x0c\x00\x01\x00\x01\x00\x00\x00\x3c\x00\x04' + socket.inet_aton(JA) if typ == 1 and jest else b''
        s.sendto(q[:2] + (b'\x81\x80' if jest else b'\x81\x83') + b'\x00\x01' + struct.pack('>H', bool(a)) + b'\0\0\0\0' + q[12:i + 5] + a, self.client_address)
        if typ == 1:
            print('DNS', nazwa, 'OK' if jest else 'NXDOMAIN', flush=True)


class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        t = self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode()
        print('HTTP', 'POST', self.headers['Host'], self.path, self.headers['User-Agent'], t, flush=True)
        self.send_response(200)
        self.end_headers()

    def log_message(self, *a):
        pass


threading.Thread(target=socketserver.ThreadingUDPServer(('0.0.0.0', 53), D).serve_forever, daemon=True).start()
print('GOTOWE', JA, flush=True)
http.server.ThreadingHTTPServer(('0.0.0.0', 80), H).serve_forever()
