"""Brama RESTCONF (RFC 8040) dla laboratorium 14/06: HTTPS + Basic → sesja NETCONF (ncclient) do Netopeer2.

Obsługuje fragment drzewa ietf-interfaces z ietf-ip w kodowaniu JSON (RFC 7951): GET kolekcji i elementu listy,
PATCH (merge), PUT (replace elementu), DELETE; błędy NETCONF mapowane na kody HTTP i ietf-restconf:errors.
To uproszczenie do nauki — prawdziwe serwery RESTCONF (np. w urządzeniach, Clixon, ConfD) obsługują całe schematy YANG.
"""
import base64
import http.server
import json
import ssl
import sys
import urllib.parse
import xml.etree.ElementTree as ET

from ncclient import manager
from ncclient.operations.rpc import RPCError

IF = "urn:ietf:params:xml:ns:yang:ietf-interfaces"
IP = "urn:ietf:params:xml:ns:yang:ietf-ip"
IANA = "urn:ietf:params:xml:ns:yang:iana-if-type"
TAGMAP = {"invalid-value": 400, "malformed-message": 400, "bad-element": 400, "missing-element": 400, "unknown-element": 400,
          "data-missing": 404, "data-exists": 409, "access-denied": 403, "lock-denied": 409, "operation-failed": 500}


def x2j(el):
    q = lambda e, n: e.find(f"{{{IF}}}{n}")
    d = {"name": q(el, "name").text}
    for k in ("description", "enabled"):
        if q(el, k) is not None:
            d[k] = q(el, k).text if k == "description" else q(el, k).text == "true"
    if q(el, "type") is not None:
        d["type"] = "iana-if-type:" + q(el, "type").text.split(":")[-1]
    v4 = el.find(f"{{{IP}}}ipv4")
    if v4 is not None:
        d["ietf-ip:ipv4"] = {"address": [{"ip": a.find(f"{{{IP}}}ip").text, "prefix-length": int(a.find(f"{{{IP}}}prefix-length").text)}
                                         for a in v4.findall(f"{{{IP}}}address")]}
    return d


def j2x(d, op=None):
    o = f' xmlns:nc="urn:ietf:params:xml:ns:netconf:base:1.0" nc:operation="{op}"' if op else ""
    s = f"<interface{o}><name>{d['name']}</name>"
    if "description" in d:
        s += f"<description>{d['description']}</description>"
    if "type" in d:
        s += f'<type xmlns:ianaift="{IANA}">ianaift:{d["type"].split(":")[-1]}</type>'
    if "enabled" in d:
        s += f"<enabled>{str(d['enabled']).lower()}</enabled>"
    if "ietf-ip:ipv4" in d:
        s += f'<ipv4 xmlns="{IP}">' + "".join(f"<address><ip>{a['ip']}</ip><prefix-length>{a['prefix-length']}</prefix-length></address>"
                                               for a in d["ietf-ip:ipv4"].get("address", [])) + "</ipv4>"
    return f'<config xmlns="urn:ietf:params:xml:ns:netconf:base:1.0"><interfaces xmlns="{IF}">{s}</interface></interfaces></config>'


class H(http.server.BaseHTTPRequestHandler):
    def send(self, code, body=None, ctype="application/yang-data+json"):
        raw = json.dumps(body, ensure_ascii=False).encode() if isinstance(body, (dict, list)) else (body or b"")
        self.send_response(code)
        if raw:
            self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def nc(self):
        h = self.headers.get("Authorization", "")
        if not h.startswith("Basic "):
            return None
        user, pw = base64.b64decode(h[6:]).decode().split(":", 1)
        return manager.connect(host="127.0.0.1", port=830, username=user, password=pw, hostkey_verify=True, look_for_keys=False, allow_agent=False, timeout=10)

    def error(self, e):
        e = e.errors[0] if getattr(e, "errors", None) else e
        self.send(TAGMAP.get(e.tag, 500), {"ietf-restconf:errors": {"error": [{"error-type": "application" if e.type == "application" else "protocol",
                                                                                "error-tag": e.tag, "error-path": e.path, "error-message": (e.message or "").strip()}]}})

    def target(self):
        p = urllib.parse.urlparse(self.path).path
        if not p.startswith("/restconf/data/ietf-interfaces:interfaces"):
            return "bad", None
        rest = p[len("/restconf/data/ietf-interfaces:interfaces"):]
        if rest == "":
            return "list", None
        if rest.startswith("/interface="):
            return "item", urllib.parse.unquote(rest[len("/interface="):])
        return "bad", None

    def handle_any(self, method):
        if self.path == "/.well-known/host-meta":
            return self.send(200, b'<XRD xmlns="http://docs.oasis-open.org/ns/xri/xrd-1.0"><Link rel="restconf" href="/restconf"/></XRD>', "application/xrd+xml")
        kind, name = self.target()
        if kind == "bad":
            return self.send(404, {"ietf-restconf:errors": {"error": [{"error-type": "protocol", "error-tag": "invalid-value", "error-message": "nieobsługiwana ścieżka"}]}})
        try:
            m = self.nc()
            if m is None:
                raise PermissionError
        except Exception:
            self.send_response(401); self.send_header("WWW-Authenticate", 'Basic realm="restconf"'); self.send_header("Content-Length", "0"); self.end_headers(); return
        try:
            if method == "GET":
                f = f'<interfaces xmlns="{IF}">' + (f"<interface><name>{name}</name></interface>" if name else "") + "</interfaces>"
                root = ET.fromstring(m.get_config(source="running", filter=("subtree", f)).data_xml)
                items = [x2j(e) for e in root.iter(f"{{{IF}}}interface")]
                if name and not items:
                    return self.send(404, {"ietf-restconf:errors": {"error": [{"error-type": "application", "error-tag": "invalid-value", "error-message": "brak zasobu"}]}})
                return self.send(200, {"ietf-interfaces:interface": items} if name else {"ietf-interfaces:interfaces": {"interface": items}})
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            if method in ("PATCH", "PUT"):
                d = body["ietf-interfaces:interface"][0]
                if d.get("name") != name:
                    return self.send(400, {"ietf-restconf:errors": {"error": [{"error-type": "protocol", "error-tag": "invalid-value", "error-message": "klucz w URI różny od treści"}]}})
                m.edit_config(target="running", config=j2x(d, "replace" if method == "PUT" else None))
            elif method == "DELETE":
                m.edit_config(target="running", config=j2x({"name": name}, "delete"))
            self.send(204)
        except RPCError as e:
            self.error(e)
        finally:
            m.close_session()

    def do_GET(self): self.handle_any("GET")
    def do_PATCH(self): self.handle_any("PATCH")
    def do_PUT(self): self.handle_any("PUT")
    def do_DELETE(self): self.handle_any("DELETE")
    def log_message(self, *a): pass


if __name__ == "__main__":
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8443), H)
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    ctx.load_cert_chain(sys.argv[1], sys.argv[2])
    srv.socket = ctx.wrap_socket(srv.socket, server_side=True)
    srv.serve_forever()
