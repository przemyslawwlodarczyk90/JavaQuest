"""Lab 26/04: języki zapytań SIEM — 25 pytań analitycznych na tym samym zbiorze w ES|QL, KQL, SQL (+ Lucene i SPL).

Zbiór (dane.py, deterministyczny): ok. 3,4 tys. zdarzeń auth/web/proc/dns z ukrytymi wzorcami ataku + tabela zasobów.
1) Elasticsearch 9.5.7 (512 MB sterty; domyślnie natywnie z zipa dla Windows ze sprawdzeniem SHA-512, --docker — obraz): indeks zdarzenia + indeks zasoby w trybie lookup; 25 zapytań ES|QL (POST /_query),
   zapytania Lucene (query_string przez _count) i kilka pułapek (domyślny LIMIT 1000, wielkość liter w keyword, błąd kolumny).
2) DuckDB (pip --target do katalogu roboczego na D): te same 25 pytań w SQL jako NIEZALEŻNY silnik kontrolny —
   wynik każdego zapytania ES|QL porównany wiersz po wierszu z SQL (percentyl z tolerancją: ES liczy go algorytmem TDigest).
3) KQL: oficjalny analizator Kusto.Language (npm @kusto/language-service-next) ze schematem tabel Zdarzenia i Zasoby —
   składnia, semantyka (nazwy kolumn, typy) i kolumny wyniku porównane z ES|QL. Emulatora Kusto (kilka GB) nie pobieramy,
   więc KQL nie jest wykonywany. SPL to tłumaczenia — w labie NIE są wykonywane.
Uruchom (po source env.sh): python -I ns26_04_queries_lab.py [--json] [--keep-image] [--docker]
"""
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns26_04_queries_lab")
ES_IMG = "elasticsearch:9.5.7"
ES_PORT = 19204
VERS = {"duckdb": "2.0.1", "@kusto/language-service-next": "12.4.1"}
KOLUMNY = [("ts", "datetime"), ("zrodlo", "string"), ("host", "string"), ("user", "string"), ("ip", "string"), ("akcja", "string"), ("wynik", "string"),
           ("status", "int"), ("bajty", "long"), ("url", "string"), ("metoda", "string"), ("proces", "string"), ("rodzic", "string"), ("domena", "string"), ("kraj", "string")]
# Celowo błędne zapytania KQL — co zgłosi analizator
KQL_BLEDNE = [
    ("nawyk z SPL", 'Zdarzenia | stats count() by user'),
    ("literówka w nazwie kolumny", 'Zdarzenia | where zrodlo == "auth" | summarize n = count() by usr'),
    ("bin bez rozmiaru kubełka", 'Zdarzenia | summarize n = count() by bin(ts)'),
    ("dangling pipe", 'Zdarzenia | where zrodlo == "dns" |'),
]


ES_ZIP_MODE = "--docker" not in sys.argv  # domyślnie natywny Elasticsearch z zipa dla Windows
ES_VER = ES_IMG.split(":")[1]
ES_ZIP_URL = f"https://artifacts.elastic.co/downloads/elasticsearch/elasticsearch-{ES_VER}-windows-x86_64.zip"
ES_DIR = os.path.join(HERE, "target", "tmp", "ns2604_es")  # ścieżka bez spacji (skrypty .bat Elasticsearch)


def start_es(work):
    """Pobiera zip (sprawdza SHA-512), rozpakowuje do target/tmp i uruchamia węzeł z 512 MB sterty na 127.0.0.1."""
    import hashlib
    import zipfile
    os.makedirs(ES_DIR, exist_ok=True)
    home = os.path.join(ES_DIR, f"elasticsearch-{ES_VER}")
    if not os.path.isdir(home):
        zp = os.path.join(ES_DIR, "es.zip")
        if not os.path.exists(zp):
            with urllib.request.urlopen(ES_ZIP_URL, timeout=1800) as r, open(zp, "wb") as f:
                shutil.copyfileobj(r, f, 1 << 20)
        with urllib.request.urlopen(ES_ZIP_URL + ".sha512", timeout=60) as r:
            want = r.read().decode().split()[0]
        h = hashlib.sha512()
        with open(zp, "rb") as f:
            for chunk in iter(lambda: f.read(1 << 20), b""):
                h.update(chunk)
        if h.hexdigest() != want:
            os.remove(zp)
            raise RuntimeError("SHA-512 zipa Elasticsearch się nie zgadza")
        with zipfile.ZipFile(zp) as z:
            z.extractall(ES_DIR)
        os.remove(zp)
    data = os.path.join(ES_DIR, "data")
    shutil.rmtree(data, ignore_errors=True)
    env = dict(os.environ, ES_JAVA_OPTS="-Xms512m -Xmx512m", ES_TMPDIR=os.path.join(ES_DIR, "tmp"))
    env.pop("JAVA_HOME", None)  # wbudowane JDK z dystrybucji
    os.makedirs(env["ES_TMPDIR"], exist_ok=True)
    args = [os.path.join(home, "bin", "elasticsearch.bat")] + [f"-E{k}={v}" for k, v in [
        ("discovery.type", "single-node"), ("xpack.security.enabled", "false"), ("xpack.ml.enabled", "false"), ("http.port", ES_PORT),
        ("network.host", "127.0.0.1"), ("path.data", data), ("path.logs", os.path.join(ES_DIR, "logs")),
        ("cluster.routing.allocation.disk.threshold_enabled", "false"), ("ingest.geoip.downloader.enabled", "false")]]
    log = open(os.path.join(ES_DIR, "stdout.log"), "wb")
    return subprocess.Popen(args, stdout=log, stderr=subprocess.STDOUT, env=env, cwd=ES_DIR)


def stop_es(p):
    if p is not None and p.poll() is None:
        subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True)
        try:
            p.wait(60)
        except Exception:
            pass


def sh(*a, t=1800):
    r = subprocess.run(list(a), capture_output=True, timeout=t)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def http(url, body=None, method=None, ctype="application/json", t=120):
    data = body if isinstance(body, bytes) else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url, data=data, headers={"Content-Type": ctype}, method=method or ("POST" if data is not None else "GET"))
    with urllib.request.urlopen(req, timeout=t) as r:
        return json.loads(r.read().decode("utf-8"))


def norm(v):
    if isinstance(v, datetime):
        return v.strftime("%Y-%m-%dT%H:%M:%S")
    if isinstance(v, str) and len(v) >= 19 and v[4] == "-" and v[10] == "T":
        return datetime.fromisoformat(v.replace("Z", "+00:00")).strftime("%Y-%m-%dT%H:%M:%S")
    if isinstance(v, bool) or v is None:
        return v
    if isinstance(v, (int, float)) or type(v).__name__ == "Decimal":
        return round(float(v), 1)
    return v


def zgodne(a, b, tol):
    if len(a) != len(b):
        return False
    for ra, rb in zip(a, b):
        if len(ra) != len(rb):
            return False
        for x, y in zip(ra, rb):
            if isinstance(x, float) and isinstance(y, float):
                if abs(x - y) > (tol or 0) * max(abs(x), abs(y), 1):
                    return False
            elif x != y:
                return False
    return True


def worker_duckdb(work):
    """Proces potomny: DuckDB trzyma plik .pyd otwarty, więc katalog da się usunąć dopiero po wyjściu procesu."""
    py = os.path.join(work, "py")
    r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", py, f"duckdb=={VERS['duckdb']}"],
                       capture_output=True, timeout=900)
    if r.returncode:
        raise RuntimeError("pip: " + r.stderr.decode()[-1500:])
    sys.path.insert(0, py)
    import duckdb
    dane = json.load(open(os.path.join(work, "dane.json"), encoding="utf-8"))
    pyt = json.load(open(os.path.join(LAB, "pytania.json"), encoding="utf-8"))
    c = duckdb.connect()
    c.execute("SET memory_limit='512MB'; SET threads=2; SET TimeZone='UTC'")
    dd_t = {"datetime": "TIMESTAMP", "string": "VARCHAR", "int": "INTEGER", "long": "BIGINT"}
    c.execute("CREATE TABLE zdarzenia (" + ", ".join(f'"{k}" {dd_t[t]}' for k, t in KOLUMNY) + ")")
    c.executemany("INSERT INTO zdarzenia VALUES (" + ", ".join("?" for _ in KOLUMNY) + ")",
                  [[datetime.fromisoformat(e["ts"].replace("Z", "+00:00")).replace(tzinfo=None) if k == "ts" else e[k] for k, _ in KOLUMNY] for e in dane["zdarzenia"]])
    c.execute("CREATE TABLE zasoby (host VARCHAR, wlasciciel VARCHAR, krytycznosc VARCHAR)")
    c.executemany("INSERT INTO zasoby VALUES (?, ?, ?)", [[z["host"], z["wlasciciel"], z["krytycznosc"]] for z in dane["zasoby"]])
    out = {"wersja": duckdb.__version__, "wiersze": c.execute("SELECT count(*) FROM zdarzenia").fetchone()[0], "wyniki": {}}
    for q in pyt:
        t0 = time.time()
        cur = c.execute(q["sql"])
        rows = cur.fetchall()
        out["wyniki"][q["id"]] = {"kolumny": [d[0] for d in cur.description], "wiersze": [[norm(v) for v in row] for row in rows],
                                  "ms": round((time.time() - t0) * 1000, 1)}
    c.close()
    print(json.dumps(out, ensure_ascii=False, default=str))


KQL_JS = r"""
const path = require('path'); const fs = require('fs');
const base = path.join(process.argv[2], 'node_modules', '@kusto', 'language-service-next');
require(path.join(base, 'bridge.js')); require(path.join(base, 'Kusto.Language.Bridge.js'));
const K = Kusto.Language, S = K.Symbols;
const inp = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const tz = new S.TableSymbol.$ctor7('Zdarzenia', inp.schemat, '');
const ta = new S.TableSymbol.$ctor7('Zasoby', '(host:string, wlasciciel:string, krytycznosc:string)', '');
const db = new S.DatabaseSymbol.$ctor1('lab', [tz, ta], false);
const gs = K.GlobalState.Default.WithCluster(new S.ClusterSymbol.$ctor1('lab', [db], false)).WithDatabase(db);
const out = {};
for (const [id, q] of inp.zapytania) {
  const code = K.KustoCode.ParseAndAnalyze(q, gs);
  const d = code.GetDiagnostics(), diag = [];
  for (let i = 0; i < d.Count; i++) { const x = d.getItem(i); diag.push({kod: x.Code, opis: x.Message, poz: x.Start}); }
  const rt = code.ResultType, kol = [];
  if (rt && rt.Columns) for (let i = 0; i < rt.Columns.Count; i++) { const c = rt.Columns.getItem(i); kol.push([c.Name, c.Type.Name]); }
  out[id] = {diagnostyka: diag, kolumny: kol};
}
console.log(JSON.stringify(out));
"""


def main():
    if "--worker" in sys.argv:
        worker_duckdb(sys.argv[sys.argv.index("--worker") + 1])
        return
    keep = "--keep-image" in sys.argv
    had = set() if ES_ZIP_MODE else set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    work = os.path.join(os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp"), "ns2604_work")
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    raw = subprocess.run([sys.executable, "-I", os.path.join(LAB, "dane.py")], capture_output=True, timeout=120).stdout.decode("utf-8")
    dane = json.loads(raw)
    with open(os.path.join(work, "dane.json"), "w", encoding="utf-8") as f:
        f.write(raw)
    pyt = json.load(open(os.path.join(LAB, "pytania.json"), encoding="utf-8"))
    zd, zas = dane["zdarzenia"], dane["zasoby"]
    out = {"zdarzen": len(zd), "zasobow": len(zas), "pytan": len(pyt), "wersje": dict(VERS, elasticsearch=ES_IMG.split(":")[1]),
           "zrodla": {s: sum(1 for e in zd if e["zrodlo"] == s) for s in sorted({e["zrodlo"] for e in zd})},
           "okres": [zd[0]["ts"], zd[-1]["ts"]], "wyniki": {}}
    es_proc = None
    try:
        # ---------- 1. Elasticsearch: ES|QL i Lucene ----------
        es_proc = start_es(work) if ES_ZIP_MODE else None
        if not ES_ZIP_MODE:
            sh("docker", "rm", "-f", "-v", "ns2604-es")
            code, o, e = sh("docker", "run", "-d", "--name", "ns2604-es", "--memory", "1200m", "-p", f"127.0.0.1:{ES_PORT}:9200", "-e", "discovery.type=single-node",
                            "-e", "xpack.security.enabled=false", "-e", "ES_JAVA_OPTS=-Xms512m -Xmx512m", "-e", "cluster.routing.allocation.disk.threshold_enabled=false", ES_IMG)
            if code:
                raise RuntimeError(e)
        E = f"http://127.0.0.1:{ES_PORT}"
        for _ in range(150):
            try:
                if http(E + "/_cluster/health")["status"] in ("green", "yellow"):
                    break
            except Exception:
                pass
            if es_proc is not None and es_proc.poll() is not None:
                raise RuntimeError("Elasticsearch zakończył się kodem " + str(es_proc.returncode))
            time.sleep(3)
        out["es_uruchomienie"] = "zip dla Windows (natywnie, bez Dockera)" if ES_ZIP_MODE else "Docker " + ES_IMG
        es_t = {"datetime": "date", "string": "keyword", "int": "integer", "long": "long"}
        http(E + "/zdarzenia", {"settings": {"number_of_replicas": 0}, "mappings": {"properties": {k: {"type": es_t[t]} for k, t in KOLUMNY}}}, "PUT")
        http(E + "/zasoby", {"settings": {"index.mode": "lookup"}, "mappings": {"properties": {"host": {"type": "keyword"}, "wlasciciel": {"type": "keyword"},
                                                                                                "krytycznosc": {"type": "keyword"}}}}, "PUT")
        for idx, docs in [("zdarzenia", zd), ("zasoby", zas)]:
            for i in range(0, len(docs), 1000):
                body = "".join(json.dumps({"index": {"_index": idx}}) + "\n" + json.dumps(d, ensure_ascii=False) + "\n" for d in docs[i:i + 1000]).encode("utf-8")
                r = http(E + "/_bulk?refresh=true", body, "POST", "application/x-ndjson")
                if r.get("errors"):
                    raise RuntimeError("bulk: " + json.dumps(r)[:500])
        out["es_wersja"] = http(E)["version"]["number"]
        out["es_dokumenty"] = http(E + "/zdarzenia/_count")["count"]
        for q in pyt:
            t0 = time.time()
            try:
                r = http(E + "/_query", {"query": q["esql"]})
                out["wyniki"][q["id"]] = {"esql_kolumny": [c["name"] for c in r["columns"]], "esql_typy": [c["type"] for c in r["columns"]],
                                          "esql": [[norm(v) for v in row] for row in r["values"]], "esql_ms": round((time.time() - t0) * 1000), "esql_took": r.get("took")}
            except urllib.error.HTTPError as he:
                out["wyniki"][q["id"]] = {"esql_blad": he.read().decode("utf-8", "replace")[:400]}
            if q.get("lucene"):
                out["wyniki"][q["id"]]["lucene_trafien"] = http(E + "/zdarzenia/_count", {"query": {"query_string": {"query": q["lucene"]}}})["count"]
        # pułapki
        pul = {}
        r = http(E + "/_query", {"query": "FROM zdarzenia | KEEP ts, zrodlo"})
        pul["esql_bez_limit_wierszy"] = len(r["values"])
        r = http(E + "/_query", {"query": "FROM zdarzenia | KEEP ts, zrodlo | LIMIT 10000"})
        pul["esql_limit_10000_wierszy"] = len(r["values"])
        pul["lucene_wynik_porazka"] = http(E + "/zdarzenia/_count", {"query": {"query_string": {"query": "wynik:porazka"}}})["count"]
        pul["lucene_wynik_Porazka"] = http(E + "/zdarzenia/_count", {"query": {"query_string": {"query": "wynik:Porazka"}}})["count"]
        pul["lucene_bez_pola_203"] = http(E + "/zdarzenia/_count", {"query": {"query_string": {"query": "\"203.0.113.50\""}}})["count"]
        pul["lucene_ip_203"] = http(E + "/zdarzenia/_count", {"query": {"query_string": {"query": "ip:\"203.0.113.50\""}}})["count"]
        pul["lucene_status_zakres_400_499"] = http(E + "/zdarzenia/_count", {"query": {"query_string": {"query": "zrodlo:web AND status:[400 TO 499]"}}})["count"]
        try:
            http(E + "/_query", {"query": "FROM zdarzenia | STATS n = COUNT(*) BY usr"})
        except urllib.error.HTTPError as he:
            pul["esql_blad_kolumny"] = json.loads(he.read().decode("utf-8"))["error"]["reason"][:200]
        r = http(E + "/_query", {"query": "FROM zdarzenia | WHERE zrodlo == \"auth\" | STATS n = COUNT(*) BY user | SORT n DESC | LIMIT 3", "profile": True})
        prof = r.get("profile", {})
        pul["esql_profile_drivers"] = len(prof.get("drivers", []))
        pul["esql_profile_operatory"] = sorted({op.get("operator", "").split("[")[0] for d in prof.get("drivers", []) for op in d.get("operators", [])})[:12]
        out["pulapki"] = pul
        stop_es(es_proc)
        es_proc = None
        sh("docker", "rm", "-f", "-v", "ns2604-es") if not ES_ZIP_MODE else None
        # ---------- 2. DuckDB: SQL jako silnik kontrolny ----------
        r = subprocess.run([sys.executable, "-I", os.path.abspath(__file__), "--worker", work], capture_output=True, timeout=1200)
        if r.returncode:
            raise RuntimeError("duckdb: " + r.stderr.decode("utf-8", "replace")[-1500:])
        dd = json.loads(r.stdout.decode("utf-8"))
        out["duckdb_wersja"], out["duckdb_wiersze"] = dd["wersja"], dd["wiersze"]
        for q in pyt:
            w, s = out["wyniki"][q["id"]], dd["wyniki"][q["id"]]
            w["pytanie"] = q["pytanie"]
            w["sql_kolumny"], w["sql"], w["sql_ms"] = s["kolumny"], s["wiersze"], s["ms"]
            w["esql_vs_sql"] = "esql" in w and zgodne(w["esql"], w["sql"], q.get("tolerancja"))
            w["kolumny_esql_vs_sql"] = w.get("esql_kolumny") == w["sql_kolumny"]
        # ---------- 3. KQL: analizator Kusto.Language ----------
        r = subprocess.run(["npm", "install", "--no-audit", "--no-fund", "--silent", "--prefix", work, "--cache", os.path.join(work, "npmcache"),
                            f"@kusto/language-service-next@{VERS['@kusto/language-service-next']}"], capture_output=True, timeout=900, shell=os.name == "nt")
        if r.returncode:
            raise RuntimeError("npm: " + r.stderr.decode("utf-8", "replace")[-800:])
        kt = {"datetime": "datetime", "string": "string", "int": "int", "long": "long"}
        inp = {"schemat": "(" + ", ".join(f"['{k}']:{kt[t]}" for k, t in KOLUMNY) + ")",
               "zapytania": [[q["id"], q["kql"]] for q in pyt] + [[f"zle{i + 1}", z] for i, (_, z) in enumerate(KQL_BLEDNE)]}
        with open(os.path.join(work, "kql_in.json"), "w", encoding="utf-8") as f:
            json.dump(inp, f, ensure_ascii=False)
        with open(os.path.join(work, "kql.js"), "w", encoding="utf-8") as f:
            f.write(KQL_JS)
        r = subprocess.run(["node", os.path.join(work, "kql.js"), work, os.path.join(work, "kql_in.json")], capture_output=True, timeout=300)
        if r.returncode:
            raise RuntimeError("node: " + r.stderr.decode("utf-8", "replace")[-800:])
        kq = json.loads(r.stdout.decode("utf-8"))
        for q in pyt:
            w, k = out["wyniki"][q["id"]], kq[q["id"]]
            w["kql_diagnostyka"] = k["diagnostyka"]
            w["kql_kolumny"] = [c[0] for c in k["kolumny"]]
            w["kql_typy"] = [c[1] for c in k["kolumny"]]
            w["kolumny_kql_vs_esql"] = w["kql_kolumny"] == w.get("esql_kolumny")
        out["kql_bledne"] = [{"opis": o, "kql": z, "diagnostyka": kq[f"zle{i + 1}"]["diagnostyka"]} for i, (o, z) in enumerate(KQL_BLEDNE)]
        W = out["wyniki"].values()
        out["podsumowanie"] = {"esql_bez_bledu": sum(1 for w in W if "esql" in w), "esql_vs_sql_zgodne": sum(1 for w in W if w.get("esql_vs_sql")),
                               "kolumny_esql_vs_sql": sum(1 for w in W if w.get("kolumny_esql_vs_sql")),
                               "kql_bez_diagnostyki": sum(1 for w in W if not w["kql_diagnostyka"]), "kolumny_kql_vs_esql": sum(1 for w in W if w["kolumny_kql_vs_esql"])}
    finally:
        stop_es(es_proc)
        if ES_ZIP_MODE:
            if not keep:
                shutil.rmtree(ES_DIR, ignore_errors=True)
        else:
            sh("docker", "rm", "-f", "-v", "ns2604-es")
            if not keep and ES_IMG not in had:
                sh("docker", "rmi", "-f", ES_IMG)
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1, default=str))


if __name__ == "__main__":
    main()
