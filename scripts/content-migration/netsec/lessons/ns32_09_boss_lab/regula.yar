rule rodzina_lab_konfiguracja
{
    meta:
        opis = "ELF: deszyfrator LCG+XOR oraz zapis crontab i programu w .cache"
        pewnosc = "srednia: algorytm wystepuje tez w uczciwych generatorach"
    strings:
        $mnoz = { 69 ?? 0D 66 19 00 }
        $dodaj = { 81 ?? 5F F3 6E 3C }
        $cron = "/etc/crontabs/" ascii
        $cache = "/.cache/" ascii
    condition:
        uint32(0) == 0x464C457F and filesize < 2MB
        and $mnoz and $dodaj and $cron and $cache
}

rule slaba_crontab
{
    meta:
        opis = "Regula do porownania: sama sciezka crontab"
    strings:
        $cron = "crontabs" ascii
    condition:
        uint32(0) == 0x464C457F and $cron
}
