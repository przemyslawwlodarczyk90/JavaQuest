"""Lab 14/06 — część NETCONF (ncclient → Netopeer2 2.1.49 / sysrepo). Wynik: JSON na stdout."""
import json
import sys
import threading
import time

from ncclient import manager
from ncclient.operations.rpc import RPCError

NS = 'xmlns="urn:ietf:params:xml:ns:yang:ietf-interfaces"'
FILTER = ("subtree", f"<interfaces {NS}/>")


def conn():
    return manager.connect(host="127.0.0.1", port=830, username="netconf", password=sys.argv[1], hostkey_verify=True,
                           look_for_keys=False, allow_agent=False, timeout=10)


def iface(name, desc, ip=None, plen=None, typ=True, enabled="true"):
    t = '<type xmlns:ianaift="urn:ietf:params:xml:ns:yang:iana-if-type">ianaift:ethernetCsmacd</type>' if typ else ""
    a = (f'<ipv4 xmlns="urn:ietf:params:xml:ns:yang:ietf-ip"><address><ip>{ip}</ip><prefix-length>{plen}</prefix-length></address></ipv4>'
         if ip else "")
    return (f'<config xmlns="urn:ietf:params:xml:ns:netconf:base:1.0"><interfaces {NS}><interface><name>{name}</name>'
            f'<description>{desc}</description>{t}<enabled>{enabled}</enabled>{a}</interface></interfaces></config>')


def err(e):
    """RPCError może zawierać kilka <rpc-error> (sysrepo zgłasza np. błąd i jego kontekst) — bierzemy pierwszy."""
    x = e.errors[0] if getattr(e, "errors", None) else e
    return dict(tag=getattr(x, "tag", None), type=getattr(x, "type", None), severity=getattr(x, "severity", None),
                message=(getattr(x, "message", "") or "").strip(), path=getattr(x, "path", None), count=len(getattr(e, "errors", []) or [1]))


def short(xml):
    return " ".join(xml.split())


def main():
    out = {}
    m = conn()
    caps = sorted(m.server_capabilities)
    out["session_id"] = m.session_id
    out["caps_count"] = len(caps)
    out["caps_base"] = [c for c in caps if c.startswith("urn:ietf:params:netconf:")]
    out["caps_models"] = [c.split("?")[0] for c in caps if "ietf-interfaces" in c or "ietf-ip?" in c or "ietf-netconf-acm" in c or "yang-push" in c]
    t = time.time(); m.get_config(source="running", filter=FILTER); out["get_ms"] = round(1000 * (time.time() - t), 1)

    # 1. NACM: użytkownik bez reguły zapisu
    try:
        m.edit_config(target="running", config=iface("Gi0/9", "test"))
        out["nacm_denied"] = None
    except RPCError as e:
        out["nacm_denied"] = err(e)
    m.close_session()
    print(json.dumps(out), flush=True)              # driver dodaje regułę NACM i uruchamia część 2


def part2():
    out = {}
    m = conn()
    # 2. powiadomienia: subskrypcja strumienia NETCONF w drugiej sesji
    n = conn()
    n.create_subscription()
    notes = []

    def listen():
        while True:
            x = n.take_notification(block=True, timeout=30)
            if x is None:
                break
            notes.append(dict(t=round(time.time(), 2), xml=short(x.notification_xml)))
    th = threading.Thread(target=listen, daemon=True); th.start()

    # 3. błąd typu (prefix-length 33) już przy edit-config
    try:
        m.edit_config(target="candidate", config=iface("Gi0/1", "WAN-A", "192.0.2.1", 33))
        out["type_error"] = None
    except RPCError as e:
        out["type_error"] = err(e)
    m.discard_changes()
    # 4. brak obowiązkowego węzła (type) — wykryje dopiero validate
    m.edit_config(target="candidate", config=iface("Gi0/3", "bez typu", typ=False))
    try:
        m.validate(source="candidate")
        out["validate_error"] = None
    except RPCError as e:
        out["validate_error"] = err(e)
    m.discard_changes()
    # 5. poprawna zmiana w candidate, różnica candidate vs running, blokada, commit
    m.lock(target="candidate")
    m.edit_config(target="candidate", config=iface("Gi0/1", "WAN-A obwod LDZ-4411", "192.0.2.1", 30))
    m.edit_config(target="candidate", config=iface("Gi0/2", "LAN uzytkownicy", "10.20.10.1", 24))
    out["running_before"] = short(m.get_config(source="running", filter=FILTER).data_xml)
    out["candidate"] = short(m.get_config(source="candidate", filter=FILTER).data_xml)
    other = conn()
    try:
        other.edit_config(target="candidate", config=iface("Gi0/7", "inna sesja"))
        out["lock_denied"] = None
    except RPCError as e:
        out["lock_denied"] = err(e)
    other.close_session()
    m.validate(source="candidate")
    t_commit = time.time(); m.commit(); out["commit_t"] = round(t_commit, 2)
    m.unlock(target="candidate")
    out["running_after"] = short(m.get_config(source="running", filter=FILTER).data_xml)
    # 6. confirmed-commit bez potwierdzenia → automatyczne wycofanie
    m.edit_config(target="candidate", config=iface("Gi0/1", "TEST zmiana ryzykowna", "192.0.2.1", 30))
    t0 = time.time(); m.commit(confirmed=True, timeout="5")
    out["confirmed_during"] = short(m.get_config(source="running", filter=("subtree", f'<interfaces {NS}><interface><name>Gi0/1</name><description/></interface></interfaces>')).data_xml)
    time.sleep(8)
    out["confirmed_after"] = short(m.get_config(source="running", filter=("subtree", f'<interfaces {NS}><interface><name>Gi0/1</name><description/></interface></interfaces>')).data_xml)
    out["confirmed_wait_s"] = round(time.time() - t0, 1)
    # 7. confirmed-commit z potwierdzeniem
    m.edit_config(target="candidate", config=iface("Gi0/2", "LAN uzytkownicy (pietro 2)", "10.20.10.1", 24))
    m.commit(confirmed=True, timeout="30"); m.commit()
    out["confirmed_ok"] = short(m.get_config(source="running", filter=("subtree", f'<interfaces {NS}><interface><name>Gi0/2</name><description/></interface></interfaces>')).data_xml)
    time.sleep(2)
    out["notifications"] = [dict(t=round(x["t"] - t_commit, 2), xml=x["xml"]) for x in notes]
    m.close_session(); n.close_session()
    print(json.dumps(out), flush=True)


if __name__ == "__main__":
    part2() if len(sys.argv) > 2 and sys.argv[2] == "part2" else main()
