import "hash"

rule jar_zbyt_ogolna {
    meta:
        opis = "PRZYKŁAD BŁĘDU: pojedyncze, popularne ciągi"
    strings:
        $a = "java/lang/ProcessBuilder"
        $b = "java/lang/Runtime"
    condition:
        any of them
}

rule jar_ogolna_fullword {
    meta:
        opis = "Te same ciągi jako całe słowa: java/lang/Runtime nie trafia w RuntimeException"
    strings:
        $a = "java/lang/ProcessBuilder" fullword
        $b = "java/lang/Runtime" fullword
    condition:
        any of them
}

rule jar_adres_c2 {
    meta:
        opis = "Wskaźnik z próbki: domena"
        wygasa = "2027-03-16"
    strings:
        $c2 = "cdn-static-sync.example" ascii wide
    condition:
        $c2
}

rule klasa_trwalosc_przez_cron {
    meta:
        opis = "Klasa Java łączy uruchamianie procesów z zapisem do crona"
        autor = "zespół detekcji (lab JavaQuest)"
        data = "2026-12-16"
        attack = "T1053.003, T1059.004"
    strings:
        $proc1 = "java/lang/ProcessBuilder" fullword
        $proc2 = "java/lang/Runtime" fullword
        $cron1 = "/etc/cron.d/"
        $cron2 = "/var/spool/cron/"
        $sh1 = "/bin/sh"
        $sh2 = "/bin/bash"
    condition:
        uint32be(0) == 0xCAFEBABE and filesize < 2MB
        and any of ($proc*) and any of ($cron*) and any of ($sh*)
}

rule klasa_trwalosc_przez_cron_ukryta {
    meta:
        opis = "Jak wyżej, ale ścieżka crona zapisana w Base64 lub XOR"
        autor = "zespół detekcji (lab JavaQuest)"
        data = "2026-12-16"
    strings:
        $proc1 = "java/lang/ProcessBuilder" fullword
        $proc2 = "java/lang/Runtime" fullword
        $b64 = "/etc/cron.d/" base64
        $xor = "/etc/cron.d/" xor(0x01-0xff)
    condition:
        uint32be(0) == 0xCAFEBABE and filesize < 2MB
        and any of ($proc*) and ($b64 or $xor)
}

rule jar_nazwa_klasy {
    meta:
        opis = "Nazwa wpisu ZIP jest widoczna bez rozpakowania"
    strings:
        $n = "com/updater/Sync.class"
    condition:
        uint32be(0) == 0x504B0304 and $n
}
