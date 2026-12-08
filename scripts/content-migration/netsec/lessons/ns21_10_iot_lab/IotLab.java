import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import java.util.stream.*;

/**
 * Lab 21/10: (1) pasywna inwentaryzacja urządzeń z bajtów DHCP DISCOVER i przydział do VLAN, z kontrolą zachowania;
 * (2) cztery warianty aktualizatora firmware wobec sześciu paczek. Wszystko w pamięci, bez sieci i urządzeń.
 * Uruchom: java -Dstdout.encoding=UTF-8 IotLab.java
 */
public class IotLab {
    // ------------------------------------------------------------------ DHCP
    static byte[] discover(String mac, String host, String vendor, int... params) {
        ByteBuffer b = ByteBuffer.allocate(400);
        b.put(new byte[]{1, 1, 6, 0}).putInt(0x1234).position(28);
        b.put(HexFormat.ofDelimiter(":").parseHex(mac)).position(236);
        b.putInt(0x63825363).put(new byte[]{53, 1, 1});
        for (var o : List.of(Map.entry(12, host), Map.entry(60, vendor)))
            if (!o.getValue().isEmpty()) b.put(o.getKey().byteValue()).put((byte) o.getValue().length()).put(o.getValue().getBytes(StandardCharsets.US_ASCII));
        b.put((byte) 55).put((byte) params.length);
        for (int p : params) b.put((byte) p);
        b.put((byte) 255);
        return Arrays.copyOf(b.array(), b.position());
    }

    record Fp(String mac, String host, String vendor, String params) { }

    static Fp parse(byte[] raw) {
        ByteBuffer b = ByteBuffer.wrap(raw);
        byte[] m = new byte[6];
        b.get(28, m);
        if (b.getInt(236) != 0x63825363) throw new IllegalArgumentException("brak magic cookie DHCP");
        Map<Integer, byte[]> o = new HashMap<>();
        b.position(240);
        for (int c; (c = b.get() & 255) != 255; ) {
            byte[] v = new byte[b.get() & 255];
            b.get(v);
            o.put(c, v);
        }
        byte[] none = {};
        String p = IntStream.range(0, o.getOrDefault(55, none).length).mapToObj(i -> "" + (o.get(55)[i] & 255)).collect(Collectors.joining(","));
        return new Fp(HexFormat.ofDelimiter(":").formatHex(m), new String(o.getOrDefault(12, none)), new String(o.getOrDefault(60, none)), p);
    }

    static String classify(Fp f) {
        String v = f.vendor() + " " + f.host();
        if (v.contains("CamCo") && f.params().equals("1,3,6,15,42")) return "kamera";
        if (v.contains("PrintCo") || f.params().endsWith("43,44,46")) return "drukarka";
        if (v.contains("udhcp") && v.contains("thermo")) return "termostat";
        if (v.contains("MSFT 5.0")) return "stacja Windows";
        if (v.contains("android-dhcp")) return "telefon";
        return "nieznane";
    }

    static final Map<String, String> VLAN = Map.of("kamera", "IOT-CAM", "drukarka", "IOT-PRINT", "termostat", "IOT-HVAC", "stacja Windows", "BIURO", "telefon", "GOSC", "nieznane", "KWARANTANNA");
    static final Map<String, Set<String>> OK = Map.of("IOT-CAM", Set.of("rejestrator:554", "ntp:123"), "IOT-PRINT", Set.of("ntp:123"), "IOT-HVAC", Set.of("broker:8883", "ntp:123"), "KWARANTANNA", Set.of());

    // ------------------------------------------------------------------ firmware
    record Pkg(String name, String model, int version, byte[] image, byte[] sha, byte[] sig) { }

    static byte[] sha(byte[] b) throws Exception { return MessageDigest.getInstance("SHA-256").digest(b); }

    static byte[] manifest(String model, int version, byte[] sha) { return (model + "|" + version + "|" + HexFormat.of().formatHex(sha)).getBytes(StandardCharsets.UTF_8); }

    static byte[] sign(PrivateKey k, String model, int v, byte[] img) throws Exception {
        Signature s = Signature.getInstance("Ed25519");
        s.initSign(k);
        s.update(manifest(model, v, sha(img)));
        return s.sign();
    }

    static Pkg pkg(String name, String model, int v, String img, PrivateKey k) throws Exception {
        byte[] i = img.getBytes(StandardCharsets.UTF_8);
        return new Pkg(name, model, v, i, sha(i), sign(k, model, v, i));
    }

    static final String MODEL = "CAM-7";
    static final int INSTALLED = 4;

    static boolean accepts(String mode, Pkg p, PublicKey k) throws Exception {
        if (mode.equals("brak kontroli")) return true;
        if (mode.equals("suma z tej samej strony")) return MessageDigest.isEqual(p.sha(), sha(p.image()));
        Signature s = Signature.getInstance("Ed25519");
        s.initVerify(k);
        s.update(manifest(p.model(), p.version(), sha(p.image())));
        if (!s.verify(p.sig())) return false;
        return mode.equals("sam podpis") || p.model().equals(MODEL) && p.version() > INSTALLED;
    }

    static String q(Object o) { return "\"" + o + "\""; }

    public static void main(String[] a) throws Exception {
        record Dev(String truth, byte[] dhcp, List<String> flows) { }
        var devs = List.of(
            new Dev("kamera", discover("02:ca:00:00:00:01", "cam-hala", "CamCo IPC", 1, 3, 6, 15, 42), List.of("rejestrator:554", "ntp:123")),
            new Dev("kamera", discover("02:ca:00:00:00:02", "cam-brama", "CamCo IPC", 1, 3, 6, 15, 42), List.of("rejestrator:554", "chmura-producenta:443")),
            new Dev("drukarka", discover("02:bb:00:00:00:03", "PRT-2P", "PrintCo JetDirect", 1, 3, 6, 15, 43, 44, 46), List.of("ntp:123")),
            new Dev("drukarka", discover("02:bb:00:00:00:04", "", "", 1, 3, 6, 43, 44, 46), List.of("ntp:123")),
            new Dev("termostat", discover("02:7e:00:00:00:05", "thermo-3", "udhcp 1.31", 1, 3, 6, 12), List.of("broker:8883")),
            new Dev("stacja Windows", discover("02:11:00:00:00:06", "KADRY-07", "MSFT 5.0", 1, 3, 6, 15, 31, 33, 43, 44, 46, 47), List.of("serwer-plikow:445")),
            new Dev("telefon", discover("06:12:00:00:00:07", "", "android-dhcp-15", 1, 3, 6, 15, 26, 28), List.of("internet:443")),
            new Dev("nieznane", discover("02:99:00:00:00:08", "esp", "", 1, 3, 28, 6), List.of("internet:6667")),
            new Dev("laptop udający kamerę", discover("02:ca:00:00:00:01", "cam-hala", "CamCo IPC", 1, 3, 6, 15, 42), List.of("serwer-plikow:445", "baza:5432")));
        List<String> rows = new ArrayList<>();
        for (Dev d : devs) {
            Fp f = parse(d.dhcp());
            String c = classify(f), v = VLAN.get(c);
            List<String> bad = d.flows().stream().filter(x -> OK.containsKey(v) && !OK.get(v).contains(x)).toList();
            rows.add("{\"truth\":" + q(d.truth()) + ",\"mac\":" + q(f.mac()) + ",\"host\":" + q(f.host()) + ",\"vendor\":" + q(f.vendor()) + ",\"params\":" + q(f.params()) + ",\"class\":" + q(c) + ",\"vlan\":" + q(v)
                + ",\"blocked\":[" + bad.stream().map(IotLab::q).collect(Collectors.joining(",")) + "]}");
        }
        KeyPair vendor = KeyPairGenerator.getInstance("Ed25519").generateKeyPair(), thief = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        Pkg good = pkg("oryginał v5", MODEL, 5, "firmware v5", vendor.getPrivate());
        byte[] evil = "firmware v5 + dodatek".getBytes(StandardCharsets.UTF_8);
        var pkgs = List.of(good,
            new Pkg("zmieniony obraz, stara suma", MODEL, 5, evil, good.sha(), good.sig()),
            new Pkg("zmieniony obraz i suma", MODEL, 5, evil, sha(evil), good.sig()),
            pkg("podpis obcym kluczem", MODEL, 6, "firmware v6 obcy", thief.getPrivate()),
            pkg("oryginalna stara v3 z luką", MODEL, 3, "firmware v3", vendor.getPrivate()),
            pkg("oryginał dla innego modelu", "CAM-9", 5, "firmware cam9", vendor.getPrivate()));
        List<String> fw = new ArrayList<>();
        for (String m : List.of("brak kontroli", "suma z tej samej strony", "sam podpis", "podpis, model i wersja")) {
            List<String> r = new ArrayList<>();
            for (Pkg p : pkgs) r.add(String.valueOf(accepts(m, p, vendor.getPublic())));
            fw.add(q(m) + ":[" + String.join(",", r) + "]");
        }
        System.out.println("{\"devices\":[" + String.join(",", rows) + "],\"packages\":[" + pkgs.stream().map(p -> q(p.name())).collect(Collectors.joining(",")) + "],\"updaters\":{" + String.join(",", fw)
            + "},\"dhcp_hex\":" + q(HexFormat.of().withDelimiter(" ").formatHex(devs.get(0).dhcp(), 236, devs.get(0).dhcp().length)) + "}");
    }
}
