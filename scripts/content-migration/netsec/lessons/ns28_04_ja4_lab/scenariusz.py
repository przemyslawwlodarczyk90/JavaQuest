"""Scenariusz 28/04 (w kontenerze): przeglądarka Chromium, curl, Python, dwa klienty Javy i podejrzany klient — prawdziwe uzgodnienia TLS."""
import os
import time

from siec import Firma, sh, w_tle

F = Firma({"lap-anna": "02:28:00:00:04:01", "srv-java": "02:28:00:00:04:02", "srv-skrypt": "02:28:00:00:04:03", "lap-marek": "02:28:00:00:04:04"},
          ["192.0.2.10", "192.0.2.20", "198.51.100.20"], {"sklep.example": "192.0.2.10", "stary.example": "192.0.2.20"})
sh("""cd /tmp; openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3650 -subj '/O=Firma/CN=Lab CA' -addext keyUsage=critical,keyCertSign,cRLSign -keyout ca.key -out ca.pem 2>/dev/null
for n in sklep stary; do openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -subj "/O=Sklep Lab/CN=$n.example" -keyout $n.key -out $n.csr 2>/dev/null
printf "subjectAltName=DNS:$n.example" > e; openssl x509 -req -in $n.csr -CA ca.pem -CAkey ca.key -days 90 -extfile e -out $n.pem 2>/dev/null; done
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj '/CN=localhost' -keyout c2.key -out c2.pem 2>/dev/null
rm -f t.p12; keytool -importcert -noprompt -alias ca -file ca.pem -keystore t.p12 -storepass changeit -storetype PKCS12 2>/dev/null""")
F.start()
F.proc.append(w_tle("inet", ["python3", "/lab/serwery.py"], "/out/serwery.txt"))
while not os.path.exists("/tmp/serwery.ok"):
    time.sleep(.2)


def uruchom(h, *a):
    w_tle(h, list(a), "/out/klienci.txt").wait(90)


for i in range(4):
    uruchom("lap-anna", "timeout", "40", "chromium", "--headless", "--no-sandbox", "--disable-gpu", "--ignore-certificate-errors", "--disable-background-networking", f"--user-data-dir=/tmp/ch{i}", "--dump-dom", "https://sklep.example/")
jv = ["java", "-Djavax.net.ssl.trustStore=/tmp/t.p12", "-Djavax.net.ssl.trustStorePassword=changeit", "-cp", "/out/klasy", "Klient"]
uruchom("srv-java", *jv, "http", "https://sklep.example/", "3")
uruchom("srv-java", *jv, "url", "https://sklep.example/", "3")
for i in range(3):
    uruchom("srv-skrypt", "curl", "-s", "-o", "/dev/null", "--cacert", "/tmp/ca.pem", "https://sklep.example/")
    uruchom("srv-skrypt", "python3", "-c", "import ssl,urllib.request as u;u.urlopen('https://sklep.example/',context=ssl.create_default_context(cafile='/tmp/ca.pem')).read()")
uruchom("srv-skrypt", "curl", "-s", "-o", "/dev/null", "--cacert", "/tmp/ca.pem", "https://stary.example/")
uruchom("lap-marek", "python3", "/lab/zly.py", "6")
# mimikra: ten sam cel i rola, ale uzgodnienie wygląda jak zwykły curl
for i in range(2):
    uruchom("lap-marek", "curl", "-sk", "-o", "/dev/null", "https://198.51.100.20/s")
F.stop()
