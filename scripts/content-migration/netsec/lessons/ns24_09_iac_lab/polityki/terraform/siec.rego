# Lab 24/09 — polityka Rego (OPA, Conftest) dla planu Terraform w formacie JSON (terraform show -json plan).
# Plan zna wartości po rozwinięciu zmiennych, for_each i bloków dynamic — kod HCL tego nie gwarantuje.
package main

import rego.v1

wrazliwe_porty := {22, 3389, 5432, 3306, 6379}

swiat := {"0.0.0.0/0", "::/0"}

zasoby contains r if {
	some r in input.resource_changes
	some akcja in r.change.actions
	akcja in {"create", "update"}
}

# reguły ingress wewnątrz aws_security_group
ingress_reguly contains {"adres": r.address, "od": i.from_port, "do": i.to_port, "proto": i.protocol, "cidr": c} if {
	some r in zasoby
	r.type == "aws_security_group"
	some i in r.change.after.ingress
	some c in array.concat(object.get(i, "cidr_blocks", []), object.get(i, "ipv6_cidr_blocks", []))
}

# osobne zasoby aws_vpc_security_group_ingress_rule (zalecany styl w providerze AWS 5+)
ingress_reguly contains {"adres": r.address, "od": a.from_port, "do": a.to_port, "proto": a.ip_protocol, "cidr": c} if {
	some r in zasoby
	r.type == "aws_vpc_security_group_ingress_rule"
	a := r.change.after
	some c in [object.get(a, "cidr_ipv4", null), object.get(a, "cidr_ipv6", null)]
	c != null
}

obejmuje(reg, port) if {
	reg.proto in {"-1", "all"}
}

obejmuje(reg, port) if {
	reg.od <= port
	port <= reg.do
}

deny contains msg if {
	some reg in ingress_reguly
	reg.cidr in swiat
	some port in wrazliwe_porty
	obejmuje(reg, port)
	msg := sprintf("SIEC-01 %s: port %d otwarty dla %s", [reg.adres, port, reg.cidr])
}

deny contains msg if {
	some r in zasoby
	r.type == "aws_db_instance"
	r.change.after.publicly_accessible == true
	msg := sprintf("DANE-01 %s: baza dostępna publicznie", [r.address])
}

deny contains msg if {
	some r in zasoby
	r.type == "aws_db_instance"
	r.change.after.storage_encrypted != true
	msg := sprintf("DANE-02 %s: dysk bazy bez szyfrowania", [r.address])
}

deny contains msg if {
	some r in zasoby
	r.type == "aws_s3_bucket_public_access_block"
	some pole in ["block_public_acls", "block_public_policy", "ignore_public_acls", "restrict_public_buckets"]
	r.change.after[pole] != true
	msg := sprintf("DANE-03 %s: %s = false", [r.address, pole])
}

# hasło wpisane w kod trafia do planu i do stanu Terraform
deny contains msg if {
	some r in zasoby
	r.type == "aws_db_instance"
	object.get(r.change.after, "manage_master_user_password", null) != true
	msg := sprintf("SEKRET-01 %s: hasło bazy w kodzie/stanie zamiast manage_master_user_password", [r.address])
}
