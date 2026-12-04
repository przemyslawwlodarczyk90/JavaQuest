"""Poprawki domeny LAB18 po analizie ścieżek (lekcja 18/05) — usuwa błędne delegacje ACL, członkostwa i flagi kont.

Zmiany ACL robi bezpośrednio na deskryptorach (SamDB, sesja systemowa): odczyt nTSecurityDescriptor, usunięcie jawnych
wpisów ACE danego powiernika (descriptor.dacl_del), zapis z kontrolką sd_flags (tylko DACL). Samba sama przelicza
dziedziczone wpisy w obiektach potomnych. Wypisuje listę wykonanych poprawek (FIX\t...).
"""
import subprocess

import ldb
from samba.auth import system_session
from samba.dcerpc import security
from samba.ndr import ndr_pack, ndr_unpack
from samba.param import LoadParm
from samba.samdb import SamDB

lp = LoadParm(); lp.load_default()
db = SamDB(url="/var/lib/samba/private/sam.ldb", session_info=system_session(), lp=lp)
B = str(db.domain_dn())


def one(expr, attrs):
    r = db.search(B, scope=ldb.SCOPE_SUBTREE, expression=expr, attrs=attrs, controls=["sd_flags:1:4"])
    assert len(r) == 1, expr
    return r[0]


def sid(name):
    return str(ndr_unpack(security.dom_sid, one("(sAMAccountName=%s)" % name, ["objectSid"])["objectSid"][0]))


def drop_aces(dn, trustee, why):
    r = db.search(dn, scope=ldb.SCOPE_BASE, attrs=["nTSecurityDescriptor"], controls=["sd_flags:1:4"])[0]
    sd = ndr_unpack(security.descriptor, r["nTSecurityDescriptor"][0])
    before = len([a for a in sd.dacl.aces if str(a.trustee) == sid(trustee) and not a.flags & security.SEC_ACE_FLAG_INHERITED_ACE])
    sd.dacl_del(security.dom_sid(sid(trustee)))
    m = ldb.Message(); m.dn = ldb.Dn(db, dn)
    m["nTSecurityDescriptor"] = ldb.MessageElement(ndr_pack(sd), ldb.FLAG_MOD_REPLACE, "nTSecurityDescriptor")
    db.modify(m, controls=["sd_flags:1:4"])
    print("FIX\tACL\t%s\t%s (usunięto ACE: %d)" % (dn.split(",")[0], why, before))


def uac(name, clear, why):
    r = one("(sAMAccountName=%s)" % name, ["userAccountControl"])
    v = int(r["userAccountControl"][0])
    m = ldb.Message(); m.dn = r.dn
    m["userAccountControl"] = ldb.MessageElement(str(v & ~clear), ldb.FLAG_MOD_REPLACE, "userAccountControl")
    db.modify(m)
    print("FIX\tUAC\t%s\t%s" % (name, why))


def unnest(group, member, why):
    subprocess.run(["samba-tool", "group", "removemembers", group, member], check=True, capture_output=True)
    print("FIX\tGRUPA\t%s\t%s" % (group, why))


gpo = {str(m["displayName"][0]): str(m.dn) for m in db.search("CN=Policies,CN=System," + B, scope=ldb.SCOPE_ONELEVEL,
                                                            expression="(objectClass=groupPolicyContainer)", attrs=["displayName"])}
drop_aces("OU=Tier0," + B, "Helpdesk", "Helpdesk bez resetu haseł kont Tier 0")
drop_aces("CN=IT-Admins,OU=Tier1," + B, "Kadry-Wszyscy", "Kadry nie zmieniają członkostwa IT-Admins")
drop_aces(B, "GPO-Editors", "GPO-Editors bez WriteDacl na domenie")
drop_aces(gpo["Tier0-Bazowa"], "IT-Admins", "GPO warstwy 0 edytują tylko administratorzy warstwy 0")
unnest("Server Operators", "Server-Admins", "Server-Admins poza Server Operators")
unnest("Administrators", "SQL-Admins", "SQL-Admins poza BUILTIN\\Administrators")
uac("z.praktykant", 0x400000, "przywrócone wstępne uwierzytelnienie Kerberos")
uac("SRV-APP01$", 0x80000, "wyłączona delegacja nieograniczona")
