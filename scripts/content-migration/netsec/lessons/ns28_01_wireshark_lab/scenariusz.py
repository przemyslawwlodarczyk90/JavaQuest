"""Scenariusz 28/01 (w kontenerze): trzy laptopy, zwykłe przeglądanie, pobranie pliku udającego PDF i okresowe połączenia z C2."""
import os
import random
import threading
import time

from siec import Firma, sh, w_tle

R = random.Random(2801)
CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36"
F = Firma({"lap-anna": "02:28:00:00:01:01", "lap-marek": "02:28:00:00:01:02", "lap-ewa": "02:28:00:00:01:03"},
          ["192.0.2.10", "192.0.2.20", "192.0.2.30", "203.0.113.45", "198.51.100.20"],
          {"wiadomosci.example": "192.0.2.10", "sklep.example": "192.0.2.10", "bank.example": "192.0.2.10", "aktualizacje.example": "192.0.2.20",
           "agent.monitoring.example": "192.0.2.30", "faktury-online.example": "203.0.113.45", "cdn-sync.example": "198.51.100.20"})
sh("cd /tmp; openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3650 -subj '/CN=Lab CA' -keyout ca.key -out ca.pem 2>/dev/null; "
   "openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -subj '/CN=sklep.example/O=Sklep Lab' -keyout strony.key -out s.csr 2>/dev/null; "
   "printf 'subjectAltName=DNS:sklep.example,DNS:bank.example,DNS:agent.monitoring.example' > s.ext; openssl x509 -req -in s.csr -CA ca.pem -CAkey ca.key -days 90 -extfile s.ext -out strony.pem 2>/dev/null; "
   "openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3650 -subj '/CN=localhost' -keyout c2.key -out c2.pem 2>/dev/null")
F.start()
F.proc.append(w_tle("inet", ["python3", "/lab/serwery.py"], "/out/serwery.txt"))
while not os.path.exists("/tmp/serwery.ok"):
    time.sleep(0.2)
T0 = time.time()


def curl(host, url, *a, env=None):
    w_tle(host, ["curl", "-s", "-o", "/dev/null", "--max-time", "20", "-A", CHROME, *a, url], env=env).wait()


def do(t):
    time.sleep(max(0, T0 + t - time.time()))


def przegladanie(host, zerno):
    r = random.Random(zerno)
    t = r.uniform(0, 3)
    while t < 62:
        do(t)
        s = r.choice(["http://wiadomosci.example/", "http://wiadomosci.example/sport", "https://sklep.example/", "https://bank.example/logowanie"])
        curl(host, s, "--cacert", "/tmp/ca.pem")
        t += r.uniform(3, 9)


def ewa():
    for k in range(12):                                     # legalny agent: równie regularny jak C2
        do(2 + 5 * k)
        curl("lap-ewa", "https://agent.monitoring.example/stan", "--cacert", "/tmp/ca.pem", "-A", "Monitoring/3.1")
        if k == 3:
            curl("lap-ewa", "http://aktualizacje.example/pakiet.bin")


def anna():
    do(26)
    curl("lap-anna", "http://faktury-online.example/")


def marek():
    do(12)
    curl("lap-marek", "http://faktury-online.example/f/4471", "-L", "-e", "http://poczta.firma.example/")
    t = 20
    k = {"SSLKEYLOGFILE": "/out/klucze.log"}                # tylko lab: klucze sesji pozwalają sprawdzić hipotezę
    open("/out/raport.bin", "wb").write(R.randbytes(180000))
    for n in range(1, 9):
        do(t)
        curl("lap-marek", f"https://cdn-sync.example:8443/s?n={n}", "-k", "-A", "Java-http-client/25", env=k)
        if n == 4:
            curl("lap-marek", "https://cdn-sync.example:8443/r", "-k", "-A", "Java-http-client/25", "--data-binary", "@/out/raport.bin", "-H", "Content-Type: application/octet-stream", env=k)
        t += 5 + R.uniform(-0.4, 0.4)


w = [threading.Thread(target=f, args=a) for f, a in ((przegladanie, ("lap-anna", 1)), (przegladanie, ("lap-marek", 2)), (przegladanie, ("lap-ewa", 3)), (ewa, ()), (anna, ()), (marek, ()))]
[x.start() for x in w]
[x.join() for x in w]
F.stop()
os.remove("/out/raport.bin")
