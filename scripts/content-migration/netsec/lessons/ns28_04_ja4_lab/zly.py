"""Udawany złośliwy klient: krótka lista szyfrów, bez SNI i ALPN, kłamliwy User-Agent przeglądarki. Pobiera stały tekst."""
import socket
import ssl
import sys
import time

for i in range(int(sys.argv[1])):
    c = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    c.check_hostname, c.verify_mode = False, ssl.CERT_NONE
    c.set_ciphers("ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES128-GCM-SHA256")
    c.maximum_version = ssl.TLSVersion.TLSv1_2
    with c.wrap_socket(socket.create_connection(("198.51.100.20", 443), 5)) as s:
        s.sendall(b"GET /s HTTP/1.1\r\nHost: 198.51.100.20\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0) Chrome/142.0.0.0\r\nConnection: close\r\n\r\n")
        while s.recv(4096):
            pass
    time.sleep(2)
