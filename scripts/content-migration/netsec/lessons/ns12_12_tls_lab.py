"""Lab 12/12: SSLSocket, SSLEngine i własny SSLContext — serwery i klienci TLS na surowych gniazdach (JDK 25) z własnym CA.

PKI (openssl): CA laboratorium, certyfikat serwera z SAN DNS:server.lab, samopodpisany „podszywacz” dla server.lab,
certyfikat klienta (CN=order-service) do mTLS. TlsLab.java sprawdza: domyślny truststore (PKIX), dodatkowe CA,
brak weryfikacji nazwy w surowym SSLSocket vs setEndpointIdentificationAlgorithm("HTTPS"), SNI, podszywacz vs trust-all,
mTLS z i bez certyfikatu klienta, niezgodność wersji protokołu i kontrast z HttpClient.
Uruchom: python -I ns12_12_tls_lab.py [--json]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns12_12_tls_lab")


def ossl(*a):
    subprocess.run(["openssl", *a], check=True, capture_output=True)


def pki(d):
    ec = ["-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes"]
    ossl("req", "-x509", *ec, "-keyout", f"{d}/ca.key", "-out", f"{d}/ca.pem", "-days", "3", "-subj", "/CN=Lab Root CA/O=JavaQuest Lab",
         "-addext", "basicConstraints=critical,CA:TRUE", "-addext", "keyUsage=critical,keyCertSign,cRLSign")
    for name, subj, ext in (("server", "/CN=server.lab", "subjectAltName=DNS:server.lab\nextendedKeyUsage=serverAuth\n"),
                            ("client", "/CN=order-service/O=JavaQuest Lab", "extendedKeyUsage=clientAuth\n")):
        ossl("req", *ec, "-keyout", f"{d}/{name}.key", "-out", f"{d}/{name}.csr", "-subj", subj)
        open(f"{d}/{name}.ext", "w").write(ext)
        ossl("x509", "-req", "-in", f"{d}/{name}.csr", "-CA", f"{d}/ca.pem", "-CAkey", f"{d}/ca.key", "-CAcreateserial", "-out", f"{d}/{name}.pem", "-days", "2", "-extfile", f"{d}/{name}.ext")
        ossl("pkcs12", "-export", "-in", f"{d}/{name}.pem", "-inkey", f"{d}/{name}.key", "-certfile", f"{d}/ca.pem", "-out", f"{d}/{name}.p12", "-passout", "pass:lab", "-name", name)
    ossl("req", "-x509", *ec, "-keyout", f"{d}/impostor.key", "-out", f"{d}/impostor.pem", "-days", "2", "-subj", "/CN=server.lab", "-addext", "subjectAltName=DNS:server.lab")
    ossl("pkcs12", "-export", "-in", f"{d}/impostor.pem", "-inkey", f"{d}/impostor.key", "-out", f"{d}/impostor.p12", "-passout", "pass:lab", "-name", "impostor")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = tempfile.mkdtemp(prefix="ns1212-", dir=HERE)
    try:
        pki(d)
        v = lambda p: p.replace("\\", "/")
        r = subprocess.run(["docker", "run", "--rm", "--add-host", "server.lab:127.0.0.1", "--add-host", "other.lab:127.0.0.1",
                            "-v", f"{v(d)}:/pki:ro", "-v", f"{v(LAB)}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "java", "-Dstdout.encoding=UTF-8", "/lab/TlsLab.java"],
                           capture_output=True, timeout=300, env=dict(os.environ, MSYS_NO_PATHCONV="1"))
        out = json.loads([l for l in r.stdout.decode("utf-8", "replace").splitlines() if l.startswith("{")][-1])
    finally:
        shutil.rmtree(d, ignore_errors=True)
    assert "unable to find valid certification path" in out["default_truststore"] and out["lab_ca"].startswith("OK TLSv1.3")
    assert out["wrong_name_no_verification"].startswith("OK") and "No subject alternative DNS name matching other.lab" in out["wrong_name_https_verification"]
    assert out["sni_by_name"].endswith("SNI=server.lab") and out["sni_by_ip"].endswith("(brak)")
    assert "unable to find valid certification path" in out["impostor_lab_ca"] and out["impostor_trust_all"].startswith("OK")
    assert not out["mtls_without_client_cert"].startswith("OK") and "order-service" in out["mtls_with_client_cert"]
    assert not out["tls12_client_vs_tls13_server"].startswith("OK") and "other.lab" in out["httpclient_wrong_name"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
