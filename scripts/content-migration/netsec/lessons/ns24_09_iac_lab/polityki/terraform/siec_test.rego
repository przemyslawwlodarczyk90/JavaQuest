# Testy jednostkowe polityki (conftest verify): polityka to kod, więc ma testy jak kod Javy.
package main

import rego.v1

plan(zasob) := {"resource_changes": [zasob]}

sg(cidr, od, do) := {"address": "aws_security_group.t", "type": "aws_security_group", "change": {"actions": ["create"], "after": {"ingress": [{"from_port": od, "to_port": do, "protocol": "tcp", "cidr_blocks": [cidr]}]}}}

test_ssh_z_internetu_odrzucone if {
	count(deny) == 1 with input as plan(sg("0.0.0.0/0", 22, 22))
}

test_zakres_portow_obejmujacy_postgres if {
	some m in deny with input as plan(sg("0.0.0.0/0", 5000, 6000))
	contains(m, "port 5432")
}

test_ssh_z_vpn_dozwolone if {
	count(deny) == 0 with input as plan(sg("10.99.0.0/24", 22, 22))
}

test_https_z_internetu_dozwolone if {
	count(deny) == 0 with input as plan(sg("0.0.0.0/0", 443, 443))
}

test_wszystkie_protokoly if {
	z := {"address": "aws_vpc_security_group_ingress_rule.t", "type": "aws_vpc_security_group_ingress_rule", "change": {"actions": ["create"], "after": {"cidr_ipv6": "::/0", "from_port": null, "to_port": null, "ip_protocol": "-1"}}}
	count(deny) == count(wrazliwe_porty) with input as plan(z)
}

test_usuniecie_nie_jest_sprawdzane if {
	z := {"address": "aws_security_group.t", "type": "aws_security_group", "change": {"actions": ["delete"], "after": null}}
	count(deny) == 0 with input as plan(z)
}
