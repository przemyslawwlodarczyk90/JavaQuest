// 13/24: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co program widzi w cudzym pliku', t: 'Program tworzy arkusz taki, jakie przysyłają ludzie, zapisuje go i otwiera od nowa. Potem przy każdej komórce wypisuje typ, `toString()` i tekst z ekranu.\n\n1. Telefon wpisany jako liczba: `toString()` daje zapis naukowy, a `DataFormatter` normalny numer.\n2. Cena jako tekst: typ `STRING`, choć na ekranie wygląda zwyczajnie.\n3. Data: to `NUMERIC`, a o dacie świadczy dopiero format.\n4. Formuła: w pliku jest przepis **i** wynik, bo przed zapisem wywołaliśmy `evaluateAll`.\n5. Brak komórki to `null`, pusta komórka to `BLANK`. `DataFormatter` radzi sobie z obiema.\n6. Zmiana danych nie odświeża zapamiętanego wyniku. Świeży daje ewaluator.\n\nNa końcu sprawdzamy wspólny styl: zmiana w jednej komórce zmienia drugą.', k: `import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

static final DataFormatter SCREEN = new DataFormatter(Locale.US);

static void show(String name, Cell cell) {
    System.out.println(name + ": " + (cell == null ? "brak komorki" : cell.getCellType() + ", toString " + cell) + ", ekran [" + SCREEN.formatCellValue(cell) + "]");
}

static byte[] customerFile() throws IOException {
    try (Workbook workbook = new XSSFWorkbook()) {
        Row row = workbook.createSheet("Cennik").createRow(0);
        row.createCell(0).setCellValue(600100200);                 // telefon jako liczba
        row.createCell(1).setCellValue("19.90");                   // cena jako tekst
        Cell date = row.createCell(2);
        date.setCellValue(LocalDate.of(2027, 1, 4));
        CellStyle style = workbook.createCellStyle();
        style.setDataFormat(workbook.createDataFormat().getFormat("dd.mm.yyyy"));
        date.setCellStyle(style);
        row.createCell(3).setCellValue(10);
        row.createCell(4).setCellFormula("D1*2");
        row.createCell(6);                                         // pusta, kolumna 5 pominieta
        workbook.getCreationHelper().createFormulaEvaluator().evaluateAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        workbook.write(out);
        return out.toByteArray();
    }
}

try (Workbook workbook = WorkbookFactory.create(new ByteArrayInputStream(customerFile()))) {
    Row row = workbook.getSheetAt(0).getRow(0);
    show("1. telefon", row.getCell(0));
    show("2. cena", row.getCell(1));
    Cell date = row.getCell(2);
    System.out.println("3. data: " + date.getCellType() + ", format daty: " + DateUtil.isCellDateFormatted(date) + ", wartosc " + date.getLocalDateTimeCellValue().toLocalDate());
    Cell formula = row.getCell(4);
    System.out.println("4. formula: " + formula.getCellFormula() + ", wynik w pliku: " + formula.getNumericCellValue());
    show("5. kolumna 5", row.getCell(5));
    show("   kolumna 6", row.getCell(6));

    row.getCell(3).setCellValue(50);
    System.out.print("6. po zmianie danych w pliku nadal: " + formula.getNumericCellValue());
    System.out.println(", ewaluator: " + workbook.getCreationHelper().createFormulaEvaluator().evaluate(formula).getNumberValue());

    row.getCell(0).getCellStyle().setAlignment(HorizontalAlignment.CENTER);
    System.out.println("7. zmieniam styl telefonu, cena ma: " + row.getCell(1).getCellStyle().getAlignment());
}
// Wynik:
// 1. telefon: NUMERIC, toString 6.001002E8, ekran [600100200]
// 2. cena: STRING, toString 19.90, ekran [19.90]
// 3. data: NUMERIC, format daty: true, wartosc 2027-01-04
// 4. formula: D1*2, wynik w pliku: 20.0
// 5. kolumna 5: brak komorki, ekran []
//    kolumna 6: BLANK, toString , ekran []
// 6. po zmianie danych w pliku nadal: 20.0, ewaluator: 100.0
// 7. zmieniam styl telefonu, cena ma: CENTER` },
  { po: 9, h: 'Mały program od początku do końca: cennik z zaznaczonymi błędami', t: 'Użytkownik przysłał cennik. Program go sprawdza i odsyła **ten sam plik z zaznaczonymi błędami**. To wygodniejsze niż lista w oknie, bo poprawki robi się od razu w Excelu.\n\n1. **Nagłówek** mówi, gdzie są kolumny. Ich kolejność nie ma znaczenia.\n2. **Cena** może być liczbą, formułą albo tekstem „12,50 zł”.\n3. **Błędna komórka** dostaje żółte tło, a obok pojawia się opis.\n4. **Styl błędu** powstaje raz. Opis słowny pomaga osobom, które nie widzą koloru, i da się po nim filtrować.\n5. **Wynik** idzie do nowego strumienia. Oryginał zostaje nietknięty.\n\nNa końcu otwieramy odesłany plik i sprawdzamy, co zobaczy użytkownik. Poprawne produkty trafiłyby do bazy tylko wtedy, gdyby lista błędów była pusta.', k: `import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

record Product(String name, BigDecimal price) { }

class PriceCheck {
    private final DataFormatter formatter = new DataFormatter(Locale.ROOT);
    final List<Product> products = new ArrayList<>();
    int errors;

    void run(InputStream in, OutputStream out) throws IOException {
        try (Workbook workbook = WorkbookFactory.create(in)) {
            CellStyle error = workbook.createCellStyle();                 // raz
            error.setFillForegroundColor(IndexedColors.YELLOW.getIndex());
            error.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            Sheet sheet = workbook.getSheetAt(0);
            Map<String, Integer> columns = new HashMap<>();
            for (Cell cell : sheet.getRow(0)) columns.put(text(cell).toLowerCase(Locale.ROOT), cell.getColumnIndex());
            int nameColumn = column(columns, "nazwa"), priceColumn = column(columns, "cena");
            int noteColumn = sheet.getRow(0).getLastCellNum();
            sheet.getRow(0).createCell(noteColumn).setCellValue("Blad");

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null || text(row.getCell(nameColumn)).isEmpty()) continue;
                Cell cell = row.getCell(priceColumn, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);   // bedzie co pokolorowac
                BigDecimal price = price(cell);
                String problem = price == null ? "to nie liczba" : price.signum() <= 0 ? "cena musi byc dodatnia" : null;
                if (problem == null) {
                    products.add(new Product(text(row.getCell(nameColumn)), price));
                } else {
                    errors++;
                    cell.setCellStyle(error);
                    row.createCell(noteColumn).setCellValue(problem);
                }
            }
            workbook.write(out);
        }
    }

    private static int column(Map<String, Integer> columns, String name) {
        Integer number = columns.get(name);
        if (number == null) throw new IllegalArgumentException("brak kolumny " + name);
        return number;
    }

    private BigDecimal price(Cell cell) {
        CellType type = cell.getCellType() == CellType.FORMULA ? cell.getCachedFormulaResultType() : cell.getCellType();
        if (type == CellType.NUMERIC) return BigDecimal.valueOf(cell.getNumericCellValue());
        try {
            return new BigDecimal(text(cell).replace("zł", "").replace(" ", "").replace(',', '.'));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private String text(Cell cell) { return formatter.formatCellValue(cell).strip(); }
}

static byte[] customerFile() throws IOException {
    try (Workbook workbook = new XSSFWorkbook()) {
        Sheet sheet = workbook.createSheet("Cennik");
        Row header = sheet.createRow(0);
        header.createCell(0).setCellValue(" Cena");
        header.createCell(1).setCellValue("Nazwa");
        String[] names = {"kubek", "lampka", null, "biurko", "pioro", "zeszyt", "plecak"};
        for (int i = 0; i < names.length; i++) if (names[i] != null) sheet.createRow(i + 1).createCell(1).setCellValue(names[i]);
        sheet.getRow(1).createCell(0).setCellValue(19.9);
        sheet.getRow(2).createCell(0).setCellValue("89,50 zł");
        sheet.getRow(4).createCell(0).setCellValue("zapytaj");
        sheet.getRow(5).createCell(0).setCellValue(-5);
        sheet.getRow(7).createCell(0).setCellFormula("A2*2");
        workbook.getCreationHelper().createFormulaEvaluator().evaluateAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        workbook.write(out);
        return out.toByteArray();
    }
}

PriceCheck check = new PriceCheck();
ByteArrayOutputStream out = new ByteArrayOutputStream();
check.run(new ByteArrayInputStream(customerFile()), out);

System.out.println("poprawne:");
check.products.forEach(product -> System.out.println("  " + product.name() + " " + product.price()));
System.out.println("bledow: " + check.errors + ", zapis do bazy: " + (check.errors == 0 ? "tak" : "nie"));

System.out.println("odeslany plik:");
try (Workbook workbook = WorkbookFactory.create(new ByteArrayInputStream(out.toByteArray()))) {
    for (Row row : workbook.getSheetAt(0)) {
        Cell note = row.getCell(2);
        if (row.getRowNum() == 0 || note == null) continue;
        boolean yellow = row.getCell(0).getCellStyle().getFillPattern() == FillPatternType.SOLID_FOREGROUND;
        System.out.println("  wiersz " + (row.getRowNum() + 1) + " " + row.getCell(1) + ": " + note + (yellow ? " (zolta)" : ""));
    }
}
// Wynik:
// poprawne:
//   kubek 19.9
//   lampka 89.50
//   plecak 39.8
// bledow: 3, zapis do bazy: nie
// odeslany plik:
//   wiersz 5 biurko: to nie liczba (zolta)
//   wiersz 6 pioro: cena musi byc dodatnia (zolta)
//   wiersz 7 zeszyt: to nie liczba (zolta)` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`Cannot get a STRING value from a NUMERIC cell`.** Zła metoda do typu. Sprawdź `getCellType()` albo użyj `DataFormatter`.\n- **`NullPointerException` na środku pliku.** Pusty wiersz albo nieutworzona komórka.\n- **Telefon wygląda jak `6.001002E8`.** `toString()` na liczbie. Użyj `DataFormatter`.\n- **Zamiast wyniku widzisz `SUM(A1:A3)`.** `DataFormatter` bez ewaluatora.\n- **Wynik formuły to `0.0`.** Plik zapisano bez `evaluateAll()`.\n- **Wynik formuły jest stary.** Dane zmieniono w kodzie. Policz od nowa.\n- **Data wczytała się jako `46391.0`.** Brak sprawdzenia `isCellDateFormatted` albo komórka nie ma formatu daty.\n- **Koloru nie widać.** Brakuje `setFillPattern` lub `setCellStyle`.\n- **Zmienił się wygląd całego arkusza.** Zmiana stylu pobranego z komórki.\n- **`overlaps with an existing merged region`.** Dwa scalone obszary mają wspólną komórkę.\n- **`unsupported file type: UNKNOWN`.** To nie jest plik Excela, najczęściej CSV.\n- **`Zip bomb detected`.** Plik rozwija się do ogromnych danych. Od obcych odrzuć.\n- **Plik ma 0 bajtów po zapisie.** Zapis do pliku otwartego przez `File`.\n- **Kolumny się pomieszały.** Numery na sztywno zamiast nazw z nagłówka.' },
];
