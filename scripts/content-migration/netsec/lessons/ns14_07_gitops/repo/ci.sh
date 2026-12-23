#!/bin/sh
# Potok CI/CD sieci jako kodu. Użycie: ci.sh mr|main|drift
#  mr    — merge request: lint, polityki, dry-run (--check --diff) bez zmian na urządzeniach
#  main  — po scaleniu: to samo + wdrożenie + weryfikacja idempotencji (drugi --check musi dać changed=0)
#  drift — zaplanowane wykrywanie dryfu: tylko --check --diff
# Hasło do Vault przychodzi z sekretu CI (plik), nigdy z repozytorium.
set -u
MODE=$1
export ANSIBLE_STDOUT_CALLBACK=ansible.posix.json ANSIBLE_LOAD_CALLBACK_PLUGINS=1
VP="--vault-password-file /run/ci-secrets/vault_pass"
stage() { printf 'STAGE\t%s\t%s\t%s\n' "$1" "$2" "$3"; }
if [ "$MODE" != drift ]; then
  out=$(yamllint -d '{extends: relaxed, rules: {line-length: {max: 140}}}' inventory.yml site.yml group_vars/routers/main.yml 2>&1); rc=$?
  stage lint $rc "$(printf '%s' "$out" | base64 -w0)"; [ $rc -eq 0 ] || exit 1
  out=$(python3 policy_check.py 2>&1); rc=$?
  stage policy $rc "$(printf '%s' "$out" | base64 -w0)"; [ $rc -eq 0 ] || exit 1
  out=$(ansible-playbook site.yml --syntax-check $VP 2>&1); rc=$?   # bez „| tail”: rc byłby kodem tail
  stage syntax $rc "$(printf '%s' "$out" | tail -n 3 | base64 -w0)"; [ $rc -eq 0 ] || exit 1
fi
out=$(ansible-playbook site.yml --check --diff $VP 2>/dev/null); rc=$?
stage check $rc "$(printf '%s' "$out" | base64 -w0)"
[ "$MODE" = main ] || exit $rc
out=$(ansible-playbook site.yml $VP 2>/dev/null); rc=$?
stage deploy $rc "$(printf '%s' "$out" | base64 -w0)"; [ $rc -eq 0 ] || exit 1
out=$(ansible-playbook site.yml --check $VP 2>/dev/null); rc=$?
stage verify $rc "$(printf '%s' "$out" | base64 -w0)"
