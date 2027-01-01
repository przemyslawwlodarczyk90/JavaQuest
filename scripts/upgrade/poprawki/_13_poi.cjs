// Klocki lekcji o Apache POI (13/23-24), wersja 5.3.0.
const { P, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'org.apache.poi.ss.usermodel': 'BorderStyle Cell CellStyle CellType CellValue DataFormatter DateUtil FillPatternType Font FormulaError FormulaEvaluator HorizontalAlignment IndexedColors Row Sheet Workbook WorkbookFactory',
  'org.apache.poi.ss.util': 'CellRangeAddress CellReference RegionUtil WorkbookUtil',
  'org.apache.poi.ss.formula': 'FormulaParseException',
  'org.apache.poi.xssf.usermodel': 'XSSFWorkbook',
  'org.apache.poi.xssf.streaming': 'SXSSFSheet SXSSFWorkbook',
  'org.apache.poi.hssf.usermodel': 'HSSFWorkbook',
  'java.time': 'Duration LocalDate LocalDateTime Month',
  'java.time.format': 'DateTimeFormatter TextStyle',
  'java.util': 'ArrayList Arrays Comparator HashMap HashSet LinkedHashMap LinkedHashSet List Locale Map Objects Set TreeMap',
  'java.util.zip': 'ZipEntry ZipInputStream',
};
const IMPORTY = 'import org.apache.poi.ss.usermodel.*;\nimport org.apache.poi.ss.util.*;\nimport org.apache.poi.ss.formula.FormulaParseException;\nimport org.apache.poi.xssf.usermodel.XSSFWorkbook;\nimport org.apache.poi.xssf.streaming.SXSSFWorkbook;\nimport org.apache.poi.hssf.usermodel.HSSFWorkbook;\nimport java.util.*;\nimport java.io.*;\nimport java.time.*;';
const Z = (b, o = {}) => P(b, { ex: 'IOException', ...o, pak: { ...PAK, ...o.pak } });
const T = (...x) => x.join('\n\n');
// quiz: niewidoczny poczatek kazdego kodu. Pytanie mowi: "cell to pusta komorka A1".
const PRZED = 'Workbook workbook = new XSSFWorkbook();\nSheet sheet = workbook.createSheet("Dane");\nRow row = sheet.createRow(0);\nCell cell = row.createCell(0);\nFormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();';
const K = (q, o, w, kod, przed = PRZED) => [q, o, w, kod, { przed }];
const W = (cialo) => `try (Workbook workbook = new XSSFWorkbook()) {\n${wc(cialo)}\n}`;
const CHECK = 'static void check(String name, boolean ok) {\n    System.out.println((ok ? "OK    " : "BŁĄD  ") + name);\n}';
const HEADER = 'static void header(Sheet sheet, String... names) {\n    Row row = sheet.createRow(0);\n    for (int i = 0; i < names.length; i++) row.createCell(i).setCellValue(names[i]);\n}';
const DATE = 'static CellStyle style(Workbook workbook, String format) {\n    CellStyle style = workbook.createCellStyle();\n    style.setDataFormat(workbook.createDataFormat().getFormat(format));\n    return style;\n}';
const SAVE = 'static long save(Workbook workbook, Path file) throws IOException {\n    try (OutputStream out = Files.newOutputStream(file)) {\n        workbook.write(out);\n    }\n    return Files.size(file);\n}';
const REOPEN = 'static Workbook reopen(Workbook workbook) throws IOException { // zapis i odczyt w pamięci\n    ByteArrayOutputStream out = new ByteArrayOutputStream();\n    workbook.write(out);\n    return WorkbookFactory.create(new ByteArrayInputStream(out.toByteArray()));\n}';
module.exports = { REOPEN, PAK, IMPORTY, Z, T, K, W, wc, PRZED, CHECK, HEADER, DATE, SAVE };
