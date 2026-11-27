"""Lab 05/07: DNS w Dockerze i Kubernetes — lista search, ndots i koszt krótkich nazw.

Model algorytmu rozwiązywania nazw glibc (resolv.conf: search, ndots; res_nsearch):
  - nazwa z kropką na końcu → tylko jako nazwa bezwzględna,
  - liczba kropek >= ndots → najpierw bezwzględnie, potem z sufiksami,
  - inaczej → najpierw z sufiksami w kolejności search, na końcu bezwzględnie.
Każda próba to zapytanie A i AAAA (getaddrinfo z AF_UNSPEC). Strefa klastra zawiera usługi
ClusterIP i headless (rekordy A podów, SRV dla nazwanych portów) wg specyfikacji DNS Kubernetes.
Liczymy liczbę zapytań i NXDOMAIN, obciążenie CoreDNS i wpływ pamięci JVM.
Adresy z RFC 1918 (klaster) i RFC 5737. Uruchom: python -I ns05_07_k8s_dns_lab.py [--json]
"""
import json
import sys

CLUSTER = "cluster.local"
ZONE = {
    # ClusterIP: nazwa usługi → wirtualny adres
    "cache.data.svc.cluster.local.": ["10.96.40.12"],
    "api.app.svc.cluster.local.": ["10.96.12.7"],
    # headless (clusterIP: None): nazwa → adresy gotowych podów + rekordy podów StatefulSet
    "kafka.data.svc.cluster.local.": ["10.244.1.21", "10.244.2.17", "10.244.3.9"],
    "kafka-0.kafka.data.svc.cluster.local.": ["10.244.1.21"],
    "kafka-1.kafka.data.svc.cluster.local.": ["10.244.2.17"],
    "kafka-2.kafka.data.svc.cluster.local.": ["10.244.3.9"],
    # nazwy zewnętrzne
    "api.github.example.": ["192.0.2.10"],
    "db.atlas.internal.": ["10.1.30.5"],
}
SRV = {"_broker._tcp.kafka.data.svc.cluster.local.": [(0, 33, 9092, f"kafka-{i}.kafka.data.svc.cluster.local.") for i in range(3)]}


def pod_resolv(ns, node_search=("eu-west-1.compute.internal",), ndots=5):
    return dict(search=[f"{ns}.svc.{CLUSTER}", f"svc.{CLUSTER}", CLUSTER, *node_search], ndots=ndots,
                nameserver="10.96.0.10")


def candidates(name, conf):
    if name.endswith("."):
        return [name]
    dots = name.count(".")
    suffixed = [f"{name}.{s}." for s in conf["search"]]
    absolute = name + "."
    return [absolute] + suffixed if dots >= conf["ndots"] else suffixed + [absolute]


def resolve(name, conf):
    tried, queries = [], 0
    for c in candidates(name, conf):
        queries += 2  # A + AAAA
        tried.append(c)
        if c in ZONE:
            return dict(name=name, found=c, addrs=ZONE[c], tried=tried, queries=queries, nxdomain=len(tried) - 1)
    return dict(name=name, found=None, addrs=[], tried=tried, queries=queries, nxdomain=len(tried))


def resolv_conf_text(conf):
    return f"nameserver {conf['nameserver']}\nsearch {' '.join(conf['search'])}\noptions ndots:{conf['ndots']}"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    app = pod_resolv("app")
    app2 = pod_resolv("app", ndots=2)
    cases = {
        "cache": resolve("cache", app),
        "cache.data": resolve("cache.data", app),
        "api": resolve("api", app),
        "api.github.example": resolve("api.github.example", app),
        "api.github.example.": resolve("api.github.example.", app),
        "api.github.example ndots2": resolve("api.github.example", app2),
        "kafka-1.kafka.data": resolve("kafka-1.kafka.data", app),
        "kafka.data.svc.cluster.local": resolve("kafka.data.svc.cluster.local", app),
        "db.atlas.internal": resolve("db.atlas.internal", app),
    }
    c = cases
    assert c["cache"]["found"] is None and c["cache"]["queries"] == 10
    assert c["cache.data"]["found"] == "cache.data.svc.cluster.local." and c["cache.data"]["queries"] == 4
    assert c["api"]["found"] == "api.app.svc.cluster.local." and c["api"]["queries"] == 2
    assert c["api.github.example"]["queries"] == 10 and c["api.github.example"]["nxdomain"] == 4
    assert c["api.github.example."]["queries"] == 2 and c["api.github.example ndots2"]["queries"] == 2
    assert c["kafka.data.svc.cluster.local"]["queries"] == 10  # 4 kropki < 5 → najpierw sufiksy!
    # Obciążenie CoreDNS: 60 podów, każdy 50 nowych połączeń/s do api.github.example
    pods, conn = 60, 50
    load = {
        "bez pamięci, ndots 5": pods * conn * c["api.github.example"]["queries"],
        "bez pamięci, FQDN z kropką": pods * conn * c["api.github.example."]["queries"],
        "JVM ttl 30 s, ndots 5": round(pods * c["api.github.example"]["queries"] / 30, 1),
    }
    assert load["bez pamięci, ndots 5"] == 30000 and load["bez pamięci, FQDN z kropką"] == 6000 and load["JVM ttl 30 s, ndots 5"] == 20.0
    srv = SRV["_broker._tcp.kafka.data.svc.cluster.local."]
    out = dict(cases=cases, resolv=resolv_conf_text(app), resolv2=resolv_conf_text(app2), load=load, pods=pods, conn=conn,
               srv=[list(s) for s in srv], search=app["search"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(resolv_conf_text(app), "\n")
    for k, r in cases.items():
        print(f"{k:30} zapytań {r['queries']:>2}, NXDOMAIN {r['nxdomain']}, wynik {r['found'] or 'BRAK'} {r['addrs']}")
        print("    próby:", " → ".join(r["tried"]))
    print("\nObciążenie CoreDNS (zapytań/s):", load)
    print("SRV _broker._tcp.kafka.data:", srv)
    print("RESULT: OK")


if __name__ == "__main__":
    main()
