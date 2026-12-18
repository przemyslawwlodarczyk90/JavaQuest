rule java_dekoder_xor_i_http
{
    meta:
        opis = "Klasa Javy: petla XOR po tablicy bajtow, polaczenie HTTP i nowy watek"
    strings:
        $http = "java/net/HttpURLConnection"
        $watek = "java/lang/Thread"
        $zamiar = "setDaemon"
        // baload; iload/iload_n; ixor; i2b; bastore
        $xor = { 33 (1A | 1B | 1C | 1D | 15 ??) 82 91 54 }
    condition:
        uint32be(0) == 0xCAFEBABE and $xor and $http and $watek and $zamiar
}

rule java_http_w_bibliotece_tekstu
{
    meta:
        opis = "Slaba regula do porownania: samo polaczenie HTTP w klasie"
    strings:
        $http = "java/net/HttpURLConnection"
    condition:
        uint32be(0) == 0xCAFEBABE and $http
}
