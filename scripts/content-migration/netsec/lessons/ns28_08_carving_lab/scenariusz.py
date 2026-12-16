"""Scenariusz 28/08 (w kontenerze): pobrania HTTP, FTP i TFTP, wysyłka formularzem i e-mail z załącznikiem. Skróty plików są prawdą do porównania."""
import hashlib
import io
import json
import os
import pathlib
import random
import subprocess
import time
import zipfile

from siec import Firma, sh, w_tle

R = random.Random(2808)
K = pathlib.Path("/tmp/pliki")
K.mkdir()
b = io.BytesIO()
with zipfile.ZipFile(b, "w") as z:
    z.writestr(zipfile.ZipInfo("lab/README.txt", (2026, 11, 1, 0, 0, 0)), "Nieszkodliwy plik laboratoryjny.\n" * 300)
(K / "faktura.jar").write_bytes(b.getvalue())
(K / "kursy.csv").write_text("\n".join(f"2026-11-{1 + i % 30:02d};EUR;{4 + R.random():.4f}" for i in range(900)))
(K / "aktualizacja.bin").write_bytes(R.randbytes(90000))
(K / "klienci.xlsx").write_bytes(b"PK\x03\x04" + R.randbytes(60000))
(K / "kopia.tar").write_bytes(R.randbytes(40000))
(K / "router.cfg").write_text("hostname r1\nusername admin secret LabHaslo-2808\ninterface Gi0/0\n ip address 10.28.1.1 255.255.255.0\n" + "! komentarz\n" * 60)
json.dump({p.name: {"bajtow": p.stat().st_size, "sha256": hashlib.sha256(p.read_bytes()).hexdigest()} for p in K.iterdir()}, open("/out/prawda.json", "w"))

F = Firma({"lap-marek": "02:28:00:00:08:02", "srv-kopie": "02:28:00:00:08:03"}, ["203.0.113.45", "192.0.2.21", "192.0.2.25"], {"pliki.example": "203.0.113.45", "ftp.example": "192.0.2.21", "poczta.example": "192.0.2.25"})
with open("/tmp/dnsmasq.conf", "a") as f:
    f.write("enable-tftp\ntftp-root=/tmp/pliki\n")
sh("chmod -R a+rX /tmp/pliki")
F.start()
F.proc.append(w_tle("inet", ["python3", "/lab/serwery.py"], "/out/serwery.txt"))
while not os.path.exists("/tmp/serwery.ok"):
    time.sleep(.2)


def u(h, *a):
    r = subprocess.run(["ip", "netns", "exec", h, *a], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"{a}: {r.stderr[-400:]}")


W = "http://pliki.example/"
u("lap-marek", "curl", "-sf", "-o", "/tmp/a", W + "faktura.jar")
u("lap-marek", "curl", "-sf", "--compressed", "-o", "/tmp/b", W + "kursy.csv")
u("lap-marek", "curl", "-sf", "-r", "0-49999", "-o", "/tmp/c1", W + "aktualizacja.bin")
u("lap-marek", "curl", "-sf", "-r", "50000-", "-o", "/tmp/c2", W + "aktualizacja.bin")
u("lap-marek", "curl", "-sf", "-o", "/tmp/d", "-F", "opis=raport", "-F", "plik=@/tmp/pliki/klienci.xlsx", W + "wyslij")
u("srv-kopie", "python3", "-c", "import ftplib\nf=ftplib.FTP('ftp.example');f.login('kopie','LabFtp-2808');f.retrbinary('RETR kopia.tar',open('/tmp/e','wb').write);f.quit()")
u("srv-kopie", "curl", "-sf", "-o", "/tmp/f", "tftp://10.28.1.1/router.cfg")
u("lap-marek", "python3", "-c", "import smtplib\nfrom email.message import EmailMessage\nm=EmailMessage();m['From']='marek@firma.example';m['To']='x@poczta.example';m['Subject']='Zestawienie';m.set_content('W zalaczniku.')\n"
  "m.add_attachment(open('/tmp/pliki/klienci.xlsx','rb').read(),maintype='application',subtype='octet-stream',filename='klienci.xlsx')\ns=smtplib.SMTP('poczta.example');s.send_message(m);s.quit()")
F.stop()
# kopia o krótkim zapisie pakietów i kopia bez kilku pakietów: typowe wady materiału
sh("editcap -s 200 /out/lab.pcap /out/krotki.pcap; editcap /out/lab.pcap /out/braki.pcap $(tshark -r /out/lab.pcap -Y 'http.response or tcp.len>1000' -T fields -e frame.number | sed -n '20p;60p')")
sh("chmod -R a+rwX /out")
