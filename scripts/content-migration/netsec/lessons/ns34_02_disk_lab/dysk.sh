#!/bin/bash
# Działa w kontenerze. Buduje mały „dysk” w pliku, kopiuje go, weryfikuje i odzyskuje skasowane pliki. Wynik: wiersze KLUCZ<TAB>WARTOŚĆ.
set -euo pipefail
export TZ=UTC LC_ALL=C.UTF-8 MTOOLS_SKIP_CHECK=1
w() { printf '%s\t%s\n' "$1" "$2"; }
cd /tmp
truncate -s 48M dysk.raw
printf 'label: dos\nstart=2048,size=32768,type=6\nstart=40960,size=49152,type=83\n' | sfdisk -q dysk.raw
F=$((2048 * 512)); E=$((40960 * 512))
# partycja FAT16
mformat -i dysk.raw@@$F -v DANE -h 4 -s 32 -T 32768 ::
echo "Raport kwartalny LAB" > raport.txt
{ echo "id;imie;miasto"; for i in $(seq 1 40); do echo "$i;Klient-$i;Miasto-$((i % 7))"; done; } > lista.csv
printf '\xff\xd8\xff\xe0LAB-OBRAZ' > foto.jpg; head -c 3000 /dev/zero | tr '\0' 'J' >> foto.jpg; printf '\xff\xd9' >> foto.jpg
mcopy -i dysk.raw@@$F raport.txt lista.csv foto.jpg ::
mdel -i dysk.raw@@$F ::lista.csv
# partycja ext4
truncate -s 24M ext.img; mkfs.ext4 -q -F -L SYSTEM ext.img
echo "haslo testowe: LAB-nie-uzywac" > klucz.txt; echo "zwykla notatka" > notatka.txt
debugfs -w -R "write notatka.txt notatka.txt" ext.img 2>/dev/null >/dev/null
debugfs -w -R "write klucz.txt klucz.txt" ext.img 2>/dev/null >/dev/null
mkdir -p /mnt/s; mount -o loop ext.img /mnt/s; rm /mnt/s/klucz.txt; sync; umount /mnt/s      # kasuje jądro, jak w zwykłym systemie
dd if=ext.img of=dysk.raw bs=512 seek=40960 conv=notrunc status=none
# tekst w miejscu bez partycji
printf 'UKRYTE-MIEDZY-PARTYCJAMI' | dd of=dysk.raw bs=512 seek=36000 conv=notrunc status=none
H=$(sha256sum dysk.raw | cut -d' ' -f1); w skrot_oryginalu "$H"; w rozmiar_raw "$(stat -c %s dysk.raw)"
# 1. obrazy: raw i E01
dc3dd if=dysk.raw hof=kopia.raw hash=sha256 hlog=dc3dd.log 2>/dev/null >/dev/null
w raw_zgodny "$([ "$(sha256sum kopia.raw | cut -d' ' -f1)" = "$H" ] && echo tak || echo nie)"
ewfacquire -u -q -t obraz -C LAB-34 -E E2 -e Celina -D "dysk szkoleniowy" -N "brak" -d sha256 -c fast -S 1G -l ewf.log dysk.raw >/dev/null 2>&1
w rozmiar_e01 "$(stat -c %s obraz.E01)"
ewfverify -q -d sha256 obraz.E01 >v1 2>&1 && w e01_weryfikacja tak || w e01_weryfikacja nie
w e01_sha256 "$(ewfverify -d sha256 obraz.E01 2>&1 | sed -n 's/^SHA256 hash stored in file:[[:space:]]*//p')"
w e01_opis "$(ewfinfo obraz.E01 | grep -E 'Case number|Evidence number|Examiner name' | sed 's/[[:space:]]\+/ /g' | tr '\n' ';')"
cp obraz.E01 zly.E01; printf '\x55\x55\x55' | dd of=zly.E01 bs=1 seek=$(($(stat -c %s zly.E01) / 2)) conv=notrunc status=none
K=0; ewfverify -d sha256 zly.E01 >v2 2>&1 || K=$?; w e01_uszkodzony_wykryty "$(grep -qiE 'FAILURE|errors|corrupt|unable|mismatch' v2 && echo tak || echo nie)"; w e01_uszkodzony_tekst "$(grep -iE 'FAILURE|error|corrupt|unable|mismatch' v2 | head -3 | tr '\n' ';')"; w e01_md5_zapisany "$(ewfverify obraz.E01 2>&1 | grep -c "^MD5 hash stored")"
# 2. montowanie do zapisu i tylko do odczytu
cp ext.img m1.img; cp ext.img m2.img; mkdir -p /mnt/a /mnt/b; HE=$(sha256sum ext.img | cut -d' ' -f1)
mount -o loop m1.img /mnt/a; ls /mnt/a >/dev/null; umount /mnt/a
mount -o loop,ro,noload m2.img /mnt/b; ls /mnt/b >/dev/null; umount /mnt/b
w rw_zmienia "$([ "$(sha256sum m1.img | cut -d' ' -f1)" = "$HE" ] && echo nie || echo tak)"
w rw_bajtow "$(cmp -l ext.img m1.img | wc -l)"
w ro_zmienia "$([ "$(sha256sum m2.img | cut -d' ' -f1)" = "$HE" ] && echo nie || echo tak)"
# 3. analiza kopii
w mmls "$(mmls kopia.raw | tail -n +6 | sed 's/[[:space:]]\+/ /g' | tr '\n' '|')"
w fls_fat "$(fls -o 2048 kopia.raw | grep -v '\$' | tr '\t' ' ' | tr '\n' '|')"
w fls_ext "$(fls -o 40960 kopia.raw | tr '\t' ' ' | tr '\n' '|')"
I=$(fls -o 2048 kopia.raw | grep -i 'ista.csv' | sed 's/.* \([0-9]\+\):.*/\1/')
icat -r -o 2048 kopia.raw "$I" > odzyskany.csv; w fat_odzyskany "$(cmp -s odzyskany.csv lista.csv && echo tak || echo nie)"; w fat_wierszy "$(wc -l < odzyskany.csv)"
J=$(fls -o 40960 kopia.raw | grep 'klucz' | sed 's/.* \([0-9]\+\)\(([^)]*)\)\?:.*/\1/' || true); w ext_wpis "${J:-brak}"
if [ -n "${J:-}" ]; then w ext_icat_bajtow "$(icat -o 40960 kopia.raw "$J" | wc -c)"; else w ext_icat_bajtow 0; fi
w ext_tekst_w_wolnym "$(dd if=kopia.raw bs=512 skip=40960 status=none | grep -a -c 'LAB-nie-uzywac' || true)"
w miedzy_partycjami "$(dd if=kopia.raw bs=512 skip=34816 count=6144 status=none | strings | head -1)"
# 4. kopia samych plików
mkdir pliki; mcopy -i dysk.raw@@$F '::*' pliki/ ; w kopia_plikow "$(ls pliki | tr '\n' ' ')"
