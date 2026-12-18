import com.google.zxing.BarcodeFormat;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.common.GlobalHistogramBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import com.google.zxing.qrcode.QRCodeWriter;
import java.awt.image.BufferedImage;
import java.io.File;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.imageio.ImageIO;

/** java -cp core-3.5.4.jar Linki.java hosty plik.txt | qr-zapisz tekst plik.png | qr-czytaj plik.png */
public class Linki {
    /** Błędna kontrola: szuka tekstu w całym adresie. */
    static boolean zla(String url) {
        return url.startsWith("https://") && url.contains("firma.example");
    }

    /** Dobra kontrola: sprawdza host po rozbiorze adresu. */
    static boolean dobra(String url) {
        try {
            URI u = new URI(url);
            String h = u.getHost();
            return "https".equals(u.getScheme()) && u.getRawUserInfo() == null && h != null
                && (h.equalsIgnoreCase("firma.example") || h.toLowerCase().endsWith(".firma.example"));
        } catch (java.net.URISyntaxException e) {
            return false;
        }
    }

    public static void main(String[] a) throws Exception {
        switch (a[0]) {
            case "hosty" -> {
                for (String s : Files.readAllLines(Path.of(a[1]))) {
                    String host;
                    try {
                        host = String.valueOf(new URI(s).getHost());
                    } catch (java.net.URISyntaxException e) {
                        host = "BŁĄD";
                    }
                    System.out.println(s + "\t" + host + "\t" + zla(s) + "\t" + dobra(s));
                }
            }
            case "qr-zapisz" -> {
                var m = new QRCodeWriter().encode(a[1], BarcodeFormat.QR_CODE, 240, 240);
                var im = new BufferedImage(240, 240, BufferedImage.TYPE_INT_RGB);
                for (int y = 0; y < 240; y++) for (int x = 0; x < 240; x++) im.setRGB(x, y, m.get(x, y) ? 0 : 0xffffff);
                ImageIO.write(im, "png", new File(a[2]));
            }
            case "qr-czytaj" -> {
                var im = ImageIO.read(new File(a[1]));
                int w = im.getWidth(), h = im.getHeight();
                var src = new RGBLuminanceSource(w, h, im.getRGB(0, 0, w, h, null, 0, w));
                System.out.println(new QRCodeReader().decode(new BinaryBitmap(new GlobalHistogramBinarizer(src))).getText());
            }
            default -> throw new IllegalArgumentException(a[0]);
        }
    }
}
