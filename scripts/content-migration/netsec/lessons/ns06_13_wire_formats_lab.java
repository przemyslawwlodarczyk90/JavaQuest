// Laboratorium lekcji 06/13: ta sama wiadomość jako JSON (REST), protobuf i ramka gRPC.
// Ręczny koder proto3 dla wiadomości:
//   message Report { int32 id = 1; string tenant = 2; int64 score = 3; bool draft = 4; repeated int32 lessons = 5; }
// (repeated int32 w proto3 jest domyślnie „packed”). Wartości domyślne nie są kodowane.
// Uruchom (JDK 21+): java scripts/content-migration/netsec/lessons/ns06_13_wire_formats_lab.java [--json]
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.stream.Collectors;

public class WireFormatsLab {

    record Report(int id, String tenant, long score, boolean draft, List<Integer> lessons) {}

    static void varint(ByteArrayOutputStream out, long v) {
        while ((v & ~0x7FL) != 0) {
            out.write((int) ((v & 0x7F) | 0x80));
            v >>>= 7;
        }
        out.write((int) v);
    }

    static byte[] protobuf(Report r) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (r.id() != 0) { out.write(0x08); varint(out, r.id()); }                 // int32: ujemne jak int64 (10 B)
        if (!r.tenant().isEmpty()) {
            byte[] s = r.tenant().getBytes(StandardCharsets.UTF_8);
            out.write(0x12); varint(out, s.length); out.writeBytes(s);
        }
        if (r.score() != 0) { out.write(0x18); varint(out, r.score()); }
        if (r.draft()) { out.write(0x20); out.write(1); }
        if (!r.lessons().isEmpty()) {
            ByteArrayOutputStream packed = new ByteArrayOutputStream();
            for (int l : r.lessons()) varint(packed, l);
            out.write(0x2A); varint(out, packed.size()); out.writeBytes(packed.toByteArray());
        }
        return out.toByteArray();
    }

    static String json(Report r) {
        return "{\"id\":" + r.id() + ",\"tenant\":\"" + r.tenant() + "\",\"score\":" + r.score() + ",\"draft\":" + r.draft()
            + ",\"lessons\":[" + r.lessons().stream().map(String::valueOf).collect(Collectors.joining(",")) + "]}";
    }

    /** gRPC Length-Prefixed-Message: 1 B flagi kompresji + 4 B długości (big-endian) + wiadomość. */
    static byte[] grpcFrame(byte[] msg) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(0);
        out.write(msg.length >>> 24); out.write(msg.length >>> 16); out.write(msg.length >>> 8); out.write(msg.length);
        out.writeBytes(msg);
        return out.toByteArray();
    }

    static final List<Report> REPORTS = List.of(
        new Report(150, "", 0, false, List.of()),
        new Report(7, "t1", 92, false, List.of(1, 2, 3)),
        new Report(300, "atlas", 1000, true, List.of()),
        new Report(1, "łódź", 5, false, List.of(127, 128)),
        new Report(0, "", 0, false, List.of()),
        new Report(42, "acme", -1, false, List.of()),
        new Report(16384, "t1", 0, true, List.of(16384)),
        new Report(2, "x", 150, false, List.of(10, 20, 30, 40, 50, 60, 70, 80, 90, 100)),
        new Report(-5, "t9", 0, false, List.of()),
        new Report(99, "szkola-podstawowa-12", 2_000_000_000L, true, List.of(1)));

    public static void main(String[] args) {
        HexFormat hex = HexFormat.ofDelimiter(" ");
        byte[] vector = protobuf(new Report(150, "", 0, false, List.of()));
        if (!hex.formatHex(vector).equals("08 96 01")) throw new AssertionError("wektor z dokumentacji protobuf");
        List<String> rows = new ArrayList<>();
        for (Report r : REPORTS) {
            byte[] pb = protobuf(r), frame = grpcFrame(pb);
            int jsonBytes = json(r).getBytes(StandardCharsets.UTF_8).length;
            rows.add("{\"report\":" + q(r.toString()) + ",\"json\":" + jsonBytes + ",\"protobuf\":" + pb.length
                + ",\"grpc\":" + frame.length + ",\"hex\":" + q(hex.formatHex(pb)) + "}");
            if (args.length == 0) {
                System.out.println(json(r));
                System.out.printf("  JSON %d B | protobuf %d B | ramka gRPC %d B%n  protobuf: %s%n", jsonBytes, pb.length, frame.length,
                    pb.length == 0 ? "(pusto: same wartości domyślne)" : hex.formatHex(pb));
            }
        }
        if (args.length > 0 && args[0].equals("--json")) {
            System.out.println("[" + String.join(",\n", rows) + "]");
            return;
        }
        System.out.println("\nWektor z dokumentacji (pole 1 = 150): " + hex.formatHex(vector) + "\nRESULT: OK");
    }

    static String q(String s) { return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\""; }
}
