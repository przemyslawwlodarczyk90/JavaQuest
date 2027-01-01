// 13/23: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co jest w komórce, a co widać na ekranie', t: 'W Excelu są dwie prawdy naraz: wartość w środku i tekst na ekranie. Program wypisuje obie. `DataFormatter` udaje ekran.\n\n1. Data bez stylu: na ekranie goła liczba. Ze stylem: zwykła data. Środek jest taki sam.\n2. Cena: format dodaje zero i przecinek, ale nie zmienia liczby.\n3. Liczba i tekst „5” wyglądają **identycznie**. Typ jest jednak inny.\n4. Skutek punktu 3: `SUM` widzi tylko jedną z nich.\n5. Formuła: najpierw zero, `evaluate` zwraca wynik, a dopiero `evaluateAll` zapisuje go w komórce.\n6. Długi numer jako liczba traci końcówkę.\n\nGdy raport „źle liczy”, sprawdź typ komórki, a nie jej wygląd.', k: `import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

static final DataFormatter SCREEN = new DataFormatter(Locale.US);

static void show(String name, Cell cell) {
    System.out.println(name + ": ekran [" + SCREEN.formatCellValue(cell) + "], typ " + cell.getCellType());
}

static CellStyle style(Workbook workbook, String format) {
    CellStyle style = workbook.createCellStyle();
    style.setDataFormat(workbook.createDataFormat().getFormat(format));
    return style;
}

try (Workbook workbook = new XSSFWorkbook()) {
    Row row = workbook.createSheet("Test").createRow(0);

    Cell date = row.createCell(0);
    date.setCellValue(LocalDate.of(2027, 1, 4));
    show("1. data bez stylu", date);
    date.setCellStyle(style(workbook, "dd.mm.yyyy"));
    show("   data ze stylem", date);
    System.out.println("   w srodku: " + date.getNumericCellValue());

    Cell price = row.createCell(1);
    price.setCellValue(1234.5);
    price.setCellStyle(style(workbook, "#,##0.00"));
    show("2. cena", price);

    Cell number = row.createCell(2);
    number.setCellValue(5);
    Cell text = row.createCell(3);
    text.setCellValue("5");
    show("3. liczba", number);
    show("   tekst", text);

    Cell sum = row.createCell(4);
    sum.setCellFormula("SUM(C1:D1)");
    FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
    System.out.println("4. SUM = " + evaluator.evaluate(sum).getNumberValue());
    System.out.print("5. w komorce: " + sum.getNumericCellValue());
    evaluator.evaluateAll();
    System.out.println(", po evaluateAll: " + sum.getNumericCellValue());

    Cell account = row.createCell(5);
    account.setCellValue(1234567890123456789L);
    System.out.println("6. 1234567890123456789 -> " + new BigDecimal(account.getNumericCellValue()));
}
// Wynik:
// 1. data bez stylu: ekran [46391], typ NUMERIC
//    data ze stylem: ekran [04.01.2027], typ NUMERIC
//    w srodku: 46391.0
// 2. cena: ekran [1,234.50], typ NUMERIC
// 3. liczba: ekran [5], typ NUMERIC
//    tekst: ekran [5], typ STRING
// 4. SUM = 5.0
// 5. w komorce: 0.0, po evaluateAll: 5.0
// 6. 1234567890123456789 -> 1234567890123456768` },
  { po: 9, h: 'Mały program od początku do końca: eksport faktury do strumienia', t: 'Klasa `InvoiceExport` zapisuje fakturę do dowolnego strumienia. Tutaj jest nim pamięć, a w aplikacji byłaby to odpowiedź HTTP.\n\n1. **Style** powstają raz, w klasie `Styles`, osobno dla każdego skoroszytu.\n2. **Pozycje** mają wartość jako formułę, bo księgowa może poprawić ilość.\n3. **Podsumowanie** składa zakres z liczby pozycji. Przy pustej fakturze wpisuje zero zamiast formuły, która wskazywałaby samą siebie.\n4. **VAT** jest zaokrąglany w formule przez `ROUND`.\n5. **`evaluateAll`** zapisuje wyniki, więc podgląd w telefonie pokaże kwoty.\n\nPotem program otwiera gotowe bajty jak odbiorca i wypisuje ekran. Ten sam sposób nadaje się do testu: bez dysku i bez Excela.', k: `import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.util.WorkbookUtil;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

record Item(String name, int quantity, BigDecimal price) { }
record Invoice(String number, LocalDate date, List<Item> items) { }

class Styles {
    final CellStyle date, money;
    Styles(Workbook workbook) { date = create(workbook, "dd.mm.yyyy"); money = create(workbook, "#,##0.00"); }
    private static CellStyle create(Workbook workbook, String format) {
        CellStyle style = workbook.createCellStyle();
        style.setDataFormat(workbook.createDataFormat().getFormat(format));
        return style;
    }
}

class InvoiceExport {
    void write(Invoice invoice, OutputStream out) throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            Styles styles = new Styles(workbook);
            Sheet sheet = workbook.createSheet(WorkbookUtil.createSafeSheetName("Faktura " + invoice.number()));
            sheet.setColumnWidth(0, 20 * 256);

            Row title = sheet.createRow(0);
            title.createCell(0).setCellValue(invoice.number());
            Cell date = title.createCell(1);
            date.setCellValue(invoice.date());
            date.setCellStyle(styles.date);

            int next = 1;
            for (Item item : invoice.items()) {
                Row row = sheet.createRow(next++);
                row.createCell(0).setCellValue(item.name());
                row.createCell(1).setCellValue(item.quantity());
                money(row, 2, styles).setCellValue(item.price().doubleValue());
                money(row, 3, styles).setCellFormula("B" + next + "*C" + next);      // next = juz numer z Excela
            }

            Cell net = summary(sheet.createRow(next), "Netto", styles);
            if (invoice.items().isEmpty()) net.setCellValue(0); else net.setCellFormula("SUM(D2:D" + next + ")");
            int netRow = next + 1;
            summary(sheet.createRow(next + 1), "VAT 23%", styles).setCellFormula("ROUND(D" + netRow + "*0.23,2)");
            summary(sheet.createRow(next + 2), "Do zaplaty", styles).setCellFormula("D" + netRow + "+D" + (netRow + 1));

            workbook.getCreationHelper().createFormulaEvaluator().evaluateAll();
            workbook.write(out);
        }
    }

    private static Cell money(Row row, int column, Styles styles) {
        Cell cell = row.createCell(column);
        cell.setCellStyle(styles.money);
        return cell;
    }

    private static Cell summary(Row row, String label, Styles styles) {
        row.createCell(0).setCellValue(label);
        return money(row, 3, styles);
    }
}

static void export(Invoice invoice) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    new InvoiceExport().write(invoice, out);

    DataFormatter screen = new DataFormatter(Locale.US);
    screen.setUseCachedValuesForFormulaCells(true);                    // pokaz zapisane wyniki, jak podglad
    try (Workbook workbook = new XSSFWorkbook(new ByteArrayInputStream(out.toByteArray()))) {
        Sheet sheet = workbook.getSheetAt(0);
        System.out.println("[" + sheet.getSheetName() + "]");
        for (Row row : sheet) {
            List<String> cells = new ArrayList<>();
            for (Cell cell : row) cells.add(screen.formatCellValue(cell));
            System.out.println("  " + String.join(" | ", cells));
        }
    }
}

export(new Invoice("F/7/2027", LocalDate.of(2027, 1, 4), List.of(
        new Item("kubek", 2, new BigDecimal("19.90")), new Item("biurko", 1, new BigDecimal("1200.00")), new Item("zeszyt", 10, new BigDecimal("4.55")))));
export(new Invoice("F/8/2027", LocalDate.of(2027, 1, 5), List.of()));
// Wynik:
// [Faktura F 7 2027]
//   F/7/2027 | 04.01.2027
//   kubek | 2 | 19.90 | 39.80
//   biurko | 1 | 1,200.00 | 1,200.00
//   zeszyt | 10 | 4.55 | 45.50
//   Netto | 1,285.30
//   VAT 23% | 295.62
//   Do zaplaty | 1,580.92
// [Faktura F 8 2027]
//   F/8/2027 | 05.01.2027
//   Netto | 0.00
//   VAT 23% | 0.00
//   Do zaplaty | 0.00` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W kolumnie z datą jest `46391`.** Brakuje stylu z formatem daty.\n- **`starts with an equals sign`.** Usuń `=` z formuły.\n- **`#NAZWA?` w Excelu.** Polska nazwa funkcji. Pisz `SUM`, `IF`, `AVERAGE`.\n- **`Parse error near char … \';\'`.** Argumenty oddziela przecinek.\n- **Suma jest za mała.** Część kwot to teksty albo zakres kończy się o wiersz za wcześnie.\n- **Podgląd pokazuje zera.** Wywołaj `evaluateAll()` przed `write`.\n- **Ewaluator zwraca stary wynik.** `clearAllCachedResultValues()`.\n- **Wiersz stracił część komórek.** Drugie `createRow` o tym samym numerze.\n- **`Invalid char … in sheet name`.** Ukośnik albo dwukropek w nazwie arkusza.\n- **`maximum number of Cell Styles was exceeded`.** Styl tworzony w pętli.\n- **`OutOfMemoryError`.** `SXSSFWorkbook` i dane czytane partiami.\n- **Plik ma 0 bajtów.** Zabrakło `write`.\n- **`ERROR Log4j API could not find a logging provider`.** To nie błąd POI. Biblioteka chce pisać logi, a nie ma dokąd. Plik powstanie. W Spring Boot problemu nie ma, a w małym programie dodaj zależność `log4j-to-slf4j`.\n- **Kolumna jest prawie niewidoczna.** Szerokość bez mnożenia przez 256.' },
];
