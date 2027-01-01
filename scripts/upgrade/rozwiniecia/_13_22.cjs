// 13/22: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden patch, trzy zasady dla null', t: 'W bazie jest profil: Ola, e-mail i dwa tagi. Przychodzi zmiana samego imienia, więc reszta pól w DTO to `null`.\n\nTen sam patch przechodzi przez trzy metody:\n\n1. **`replace`**, bez dodatków. E-mail i tagi znikają.\n2. **`patch`**, z `IGNORE`. Zmienia się tylko imię.\n3. **`reset`**, z `SET_TO_DEFAULT`. Zamiast `null` pojawiają się puste wartości.\n\nDalej dwa szczegóły. Druga zmiana zawiera nowe tagi: lista zostaje wyczyszczona i wypełniona, ale to **wciąż ten sam obiekt listy**. Na końcu rekord jako cel: metoda się skompilowała i nic nie zrobiła.\n\nZwróć uwagę, że punkt 1 nie daje żadnego ostrzeżenia. Chroni Cię tylko test.', k: `import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

class Profile {
    private String name = "Ola";
    private String email = "ola@a.pl";
    private List<String> tags = new ArrayList<>(List.of("vip", "gdansk"));
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public String toString() { return name + " | " + (email == null ? "null" : "'" + email + "'") + " | " + tags; }
}

record ProfilePatch(String name, String email, List<String> tags) { }

record Frozen(String name) { }

@Mapper
interface ProfileMapper {
    void replace(ProfilePatch patch, @MappingTarget Profile profile);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void patch(ProfilePatch patch, @MappingTarget Profile profile);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.SET_TO_DEFAULT)
    void reset(ProfilePatch patch, @MappingTarget Profile profile);

    void freeze(ProfilePatch patch, @MappingTarget Frozen frozen);
}

ProfileMapper mapper = Mappers.getMapper(ProfileMapper.class);
ProfilePatch onlyName = new ProfilePatch("Ala", null, null);
System.out.println("w bazie: " + new Profile());

Profile a = new Profile();
mapper.replace(onlyName, a);
System.out.println("replace: " + a);

Profile b = new Profile();
mapper.patch(onlyName, b);
System.out.println("patch:   " + b);

Profile c = new Profile();
mapper.reset(onlyName, c);
System.out.println("reset:   " + c);

List<String> before = b.getTags();
mapper.patch(new ProfilePatch(null, null, List.of("nowy")), b);
System.out.println("tagi:    " + b + ", ta sama lista: " + (before == b.getTags()));

Frozen frozen = new Frozen("Ola");
mapper.freeze(onlyName, frozen);
System.out.println("rekord:  " + frozen.name());
// Wynik:
// w bazie: Ola | 'ola@a.pl' | [vip, gdansk]
// replace: Ala | null | null
// patch:   Ala | 'ola@a.pl' | [vip, gdansk]
// reset:   Ala | '' | []
// tagi:    Ala | 'ola@a.pl' | [nowy], ta sama lista: true
// rekord:  Ola` },
  { po: 9, h: 'Mały program od początku do końca: zamówienie z klientem, pozycjami i PATCH', t: 'Program udaje trzy żądania do API zamówień: pokaż, zmień część, zmień nieistniejące.\n\n1. **`AddressMapper`** zna jedną regułę: adres w jednej linii. Używa go `OrderMapper` przez `uses`.\n2. **`OrderMapper`** składa odpowiedź: spłaszcza imię klienta kropką, używa adresu, mapuje pozycje i zamienia status przez `@ValueMapping`.\n3. **`OrderPatch`** ma tylko dwa pola. Kompilator zapytał też o `items`, bo listę z samym getterem da się wypełnić przez `addAll`. Stąd `ignore = true`. Statusu klient nie zmieni, bo nie ma jak go wysłać.\n4. **`IGNORE` i `@Condition`** razem: ani `null`, ani pusty tekst niczego nie skasują.\n5. **Serwis** szuka zamówienia i pilnuje reguły, że wysłanego nie da się zmienić. Mapper o tej regule nic nie wie.\n\nPorównaj drugą i trzecią linię wyniku. Zmieniła się tylko uwaga, a adres został.', k: `import org.mapstruct.Condition;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.ValueMapping;
import org.mapstruct.factory.Mappers;

enum Status { NEW, PAID, SENT }
enum StatusDto { OPEN, SENT }

record Address(String street, String city) { }
record Customer(String name, String passwordHash) { }
record Item(String product, int price, int quantity) { int value() { return price * quantity; } }

class Order {
    private final long id;
    private final Customer customer;
    private final List<Item> items;
    private Address address;
    private String note;
    private Status status;
    Order(long id, Customer customer, List<Item> items, Address address, String note, Status status) {
        this.id = id; this.customer = customer; this.items = items; this.address = address; this.note = note; this.status = status;
    }
    public long getId() { return id; }
    public Customer getCustomer() { return customer; }
    public List<Item> getItems() { return List.copyOf(items); }
    public Address getAddress() { return address; }
    public void setAddress(Address address) { this.address = address; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public Status getStatus() { return status; }
    public int getTotal() { return items.stream().mapToInt(Item::value).sum(); }
}

record ItemDto(String product, int value) { }
record OrderDto(long id, String customer, String address, String note, StatusDto status, List<ItemDto> items, int total) { }
record OrderPatch(Address address, String note) { }

@Mapper
interface AddressMapper {
    default String oneLine(Address address) { return address == null ? null : address.street() + ", " + address.city(); }
}

@Mapper(uses = AddressMapper.class, unmappedTargetPolicy = ReportingPolicy.ERROR,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
interface OrderMapper {
    @Mapping(source = "customer.name", target = "customer")
    OrderDto toDto(Order order);

    @Mapping(target = "value", expression = "java(item.value())")
    ItemDto toDto(Item item);

    @ValueMapping(source = "NEW", target = "OPEN")
    @ValueMapping(source = "PAID", target = "OPEN")
    StatusDto toDto(Status status);

    @Mapping(target = "items", ignore = true)       // lista z getterem tez jest celem
    void patch(OrderPatch patch, @MappingTarget Order order);

    @Condition
    default boolean hasText(String text) { return text != null && !text.isBlank(); }
}

class OrderService {
    private final OrderMapper mapper = Mappers.getMapper(OrderMapper.class);
    private final Map<Long, Order> orders = new HashMap<>();
    void add(Order order) { orders.put(order.getId(), order); }

    String get(long id) { return orders.containsKey(id) ? "200 " + line(mapper.toDto(orders.get(id))) : "404"; }

    String patch(long id, OrderPatch patch) {
        Order order = orders.get(id);
        if (order == null) return "404";
        if (order.getStatus() == Status.SENT) return "409 juz wyslane";      // regula biznesowa
        mapper.patch(patch, order);
        return "200 " + line(mapper.toDto(order));
    }

    private static String line(OrderDto d) {
        return d.id() + " " + d.customer() + " | " + d.address() + " | " + d.note() + " | " + d.status() + " | " + d.total() + " zl";
    }
}

OrderService service = new OrderService();
List<Item> items = List.of(new Item("kubek", 20, 2), new Item("lampka", 90, 1));
service.add(new Order(1, new Customer("Ola", "tajne"), items, new Address("Dluga 7", "Gdansk"), "dzwonic", Status.PAID));
service.add(new Order(2, new Customer("Jan", "tajne"), items, new Address("Krotka 1", "Sopot"), "brak", Status.SENT));

System.out.println("GET   -> " + service.get(1));
System.out.println("PATCH -> " + service.patch(1, new OrderPatch(null, "zostawic u sasiada")));
System.out.println("PATCH -> " + service.patch(1, new OrderPatch(new Address("Morska 3", "Gdynia"), "")));
System.out.println("PATCH -> " + service.patch(2, new OrderPatch(null, "zmiana")));
System.out.println("PATCH -> " + service.patch(9, new OrderPatch(null, "zmiana")));
// Wynik:
// GET   -> 200 1 Ola | Dluga 7, Gdansk | dzwonic | OPEN | 130 zl
// PATCH -> 200 1 Ola | Dluga 7, Gdansk | zostawic u sasiada | OPEN | 130 zl
// PATCH -> 200 1 Ola | Morska 3, Gdynia | zostawic u sasiada | OPEN | 130 zl
// PATCH -> 409 juz wyslane
// PATCH -> 404` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Po zmianie jednego pola inne znikają.** Brakuje `IGNORE` w metodzie z `@MappingTarget`.\n- **Aktualizacja nic nie zmienia.** Celem jest rekord albo klasa bez setterów.\n- **Klient nie może wyczyścić pola.** `IGNORE` traktuje `null` jako brak zmiany.\n- **Wartość domyślna się nie pojawia.** Źródło ma `""` albo `0`, a nie `null`.\n- **`Ambiguous mapping methods`.** Dwie metody o tych samych typach. Dodaj `@Named`.\n- **`Qualifier error`.** Inny tekst w `@Named` albo zły import.\n- **Metoda z `@Named` nie działa i nic nie zgłasza.** Brakuje `qualifiedByName`.\n- **`has no property named …` przy `qualifiedByName`.** Dopisz `source`.\n- **`StackOverflowError`.** Dwa obiekty wskazują na siebie.\n- **`constants … have no corresponding constant`.** Nowa wartość enuma bez reguły `@ValueMapping`.\n- **Setki zapytań przy liście.** Getter pobiera leniwą relację dla każdego elementu.' },
];
