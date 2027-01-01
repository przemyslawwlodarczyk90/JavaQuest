// 13/21: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co MapStruct robi z każdym rodzajem pola', t: 'Jeden obiekt i siedem sytuacji. Czytaj mapper i wynik obok siebie.\n\n1. `id`: ta sama nazwa i typ. Nic nie piszesz.\n2. `name`: inna nazwa w źródle, więc `source = "title"`.\n3. `city`: dwa poziomy w głąb, `customer.city`.\n4. `status`: enum staje się tekstem.\n5. `created`: data według wzoru.\n6. `quantity`: `int` zamienia się na `long`.\n7. `channel`: stała.\n\nDruga linia to zamówienie z samymi brakami. Żadnego wyjątku: teksty są `null`, liczba to zero, a stała zostaje.\n\nTrzecia część pokazuje, co jest kopią. Listę MapStruct tworzy nową, ale obiekt `Customer` jest wspólny, bo typ po obu stronach jest ten sam.', k: `import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

enum Status { NEW, PAID }

record Customer(String name, String city) { }

record Order(Long id, String title, Customer customer, Status status, LocalDate created, int quantity, List<String> tags) { }

record OrderDto(Long id, String name, String city, String status, String created, long quantity, String channel) { }

record OrderCopy(Customer customer, List<String> tags) { }

@Mapper
interface OrderMapper {
    @Mapping(source = "title", target = "name")
    @Mapping(source = "customer.city", target = "city")
    @Mapping(target = "created", dateFormat = "dd.MM.yyyy")
    @Mapping(target = "channel", constant = "web")
    OrderDto toDto(Order order);

    OrderCopy toCopy(Order order);
}

static void show(OrderDto d) {
    System.out.println(String.join(" | ", "id " + d.id(), d.name(), d.city(), d.status(), d.created(), "szt. " + d.quantity(), d.channel()));
}

OrderMapper mapper = Mappers.getMapper(OrderMapper.class);
Order order = new Order(7L, "kubek", new Customer("Ola", "Gdansk"), Status.PAID, LocalDate.of(2027, 1, 4), 3, new ArrayList<>(List.of("prezent")));

System.out.println("klasa: " + mapper.getClass().getSimpleName());
show(mapper.toDto(order));
show(mapper.toDto(new Order(null, null, null, null, null, 0, null)));

OrderCopy copy = mapper.toCopy(order);
order.tags().add("pilne");
System.out.println("lista w kopii: " + copy.tags() + ", w zamowieniu: " + order.tags());
System.out.println("ten sam Customer: " + (copy.customer() == order.customer()));
// Wynik:
// klasa: OrderMapperImpl
// id 7 | kubek | Gdansk | PAID | 04.01.2027 | szt. 3 | web
// id null | null | null | null | null | szt. 0 | web
// lista w kopii: [prezent], w zamowieniu: [prezent, pilne]
// ten sam Customer: true` },
  { po: 9, h: 'Mały program od początku do końca: katalog sklepu z trzema widokami', t: 'Sklep ma jedną encję `Product` i trzy rodzaje odpowiedzi.\n\n1. **`ProductListItem`**: krótka wersja na listę. Cena jest tekstem dla człowieka.\n2. **`ProductDetails`**: pełna wersja. Liczy dostępność i marżę pomija, bo klient nie powinien jej widzieć.\n3. **`NewProduct`**: to, co przysyła klient. Nie ma `id` ani `cost`, więc nie może ich ustawić.\n\nW mapperze zwróć uwagę na trzy rzeczy:\n\n- zasady `ERROR` zmuszają do decyzji o każdym polu. Dlatego `toEntity` ma `ignore = true` przy `id` i `cost`,\n- `label` i `price` to zwykłe metody `default`, wybierane po typie albo przez wyrażenie,\n- metoda listy nie powtarza żadnych reguł.\n\nSerwis na końcu nadaje `id`. To jego zadanie, a nie mappera.', k: `import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

record Product(Long id, String title, BigDecimal price, BigDecimal cost, int stock) {
    Product withId(long newId) { return new Product(newId, title, price, cost, stock); }
}

record ProductListItem(Long id, String name, String price) { }
record ProductDetails(Long id, String name, BigDecimal price, String availability) { }
record NewProduct(String name, String price, int stock) { }

@Mapper(unmappedTargetPolicy = ReportingPolicy.ERROR, typeConversionPolicy = ReportingPolicy.ERROR)
interface ProductMapper {
    @Mapping(source = "title", target = "name")
    @Mapping(target = "price", expression = "java(price(product.price()))")
    ProductListItem toListItem(Product product);

    List<ProductListItem> toList(List<Product> products);

    @Mapping(source = "title", target = "name")
    @Mapping(target = "availability", expression = "java(label(product.stock()))")
    ProductDetails toDetails(Product product);

    @Mapping(source = "name", target = "title")
    @Mapping(target = "id", ignore = true)          // nada je serwis
    @Mapping(target = "cost", ignore = true)        // klient nie moze go ustawic
    Product toEntity(NewProduct form);

    default String price(BigDecimal value) {
        return value == null ? "zapytaj" : value.toPlainString().replace('.', ',') + " zl";
    }

    default String label(int stock) {
        return stock == 0 ? "brak" : stock < 5 ? "ostatnie sztuki" : "dostepny";
    }
}

class Catalog {
    private static final ProductMapper MAPPER = Mappers.getMapper(ProductMapper.class);
    private final Map<Long, Product> products = new TreeMap<>();

    ProductDetails add(NewProduct form) {
        Product saved = MAPPER.toEntity(form).withId(products.size() + 1);
        products.put(saved.id(), saved);
        return MAPPER.toDetails(saved);
    }

    List<ProductListItem> list() { return MAPPER.toList(List.copyOf(products.values())); }

    Optional<ProductDetails> find(long id) { return Optional.ofNullable(MAPPER.toDetails(products.get(id))); }
}

Catalog catalog = new Catalog();
System.out.println("POST -> " + catalog.add(new NewProduct("kubek", "19.90", 12)));
System.out.println("POST -> " + catalog.add(new NewProduct("lampka", "89.00", 2)));
System.out.println("POST -> " + catalog.add(new NewProduct("biurko", null, 0)));

catalog.list().forEach(item -> System.out.println("lista: " + item.id() + ". " + item.name() + ", " + item.price()));
System.out.println("GET /2 -> " + catalog.find(2).map(ProductDetails::availability).orElse("404"));
System.out.println("GET /9 -> " + catalog.find(9).map(ProductDetails::availability).orElse("404"));
try {
    catalog.add(new NewProduct("krzeslo", "tanio", 1));
} catch (NumberFormatException e) {
    System.out.println("400: cena nie jest liczba");
}
// Wynik:
// POST -> ProductDetails[id=1, name=kubek, price=19.90, availability=dostepny]
// POST -> ProductDetails[id=2, name=lampka, price=89.00, availability=ostatnie sztuki]
// POST -> ProductDetails[id=3, name=biurko, price=null, availability=brak]
// lista: 1. kubek, 19,90 zl
// lista: 2. lampka, 89,00 zl
// lista: 3. biurko, zapytaj
// GET /2 -> ostatnie sztuki
// GET /9 -> 404
// 400: cena nie jest liczba` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`getMapper` rzuca wyjątek o braku implementacji.** Nie działa `mapstruct-processor` albo brakuje `@Mapper`.\n- **Pole w odpowiedzi jest zawsze `null`.** Szukaj w budowaniu ostrzeżenia „Unmapped target property”.\n- **`No property named … exists in source`.** Literówka w `source`.\n- **`Unknown property … in result type`.** Literówka w `target` albo zamienione strony.\n- **„cannot find symbol” w pliku …Impl.** Błąd jest w `expression`, zwykle nazwa parametru.\n- **`Can\'t map property`.** Brak zamiany między typami. Dopisz metodę.\n- **Po dodaniu MapStruct zniknęły gettery Lomboka.** Wpisz Lomboka do `annotationProcessorPaths`.\n- **Liczba w DTO jest dziwna albo ujemna.** `long` został ucięty do `int`.\n- **Wszystkie teksty nagle są wielkimi literami.** Metoda `default String …(String)` działa dla każdego pola.\n- **Zmiana w interfejsie nie działa.** Uruchom `mvn clean compile`.\n- **`LazyInitializationException` w mapperze.** Mapujesz encję po zamknięciu sesji.' },
];
