// Klocki lekcji o Guice (13/19-20): te same klasy co w 13/18, tylko z @Inject. Guice 7.0.0 = jakarta.inject (nie javax).
const { P, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'com.google.inject': 'AbstractModule ConfigurationException CreationException Guice Inject Injector Key Module PrivateModule Provider Provides ProvisionException Scopes Singleton Stage TypeLiteral',
  'com.google.inject.name': 'Named Names',
  'com.google.inject.multibindings': 'MapBinder Multibinder',
  'com.google.inject.util': 'Modules',
  'java.time': 'Clock Duration Instant LocalDate LocalDateTime ZoneId ZoneOffset',
};
const IMPORTY = Object.entries({ ...PAK, 'java.util': '*', 'java.util.function': '*' }).flatMap(([p, n]) => n.split(' ').map(x => `import ${p}.${x};`)).join('\n');
const Z = (b, o = {}) => P(b, { ...o, pak: { ...PAK, ...o.pak } });
const T = (...x) => x.join('\n\n');
const K = (nazwa, pola, metody, inject = true) => `class ${nazwa} {\n${pola.map(([t, n]) => `    private final ${t} ${n};`).join('\n')}\n\n${inject ? '    @Inject\n' : ''}    ${nazwa}(${pola.map(([t, n]) => `${t} ${n}`).join(', ')}) {\n${pola.map(([, n]) => `        this.${n} = ${n};`).join('\n')}\n    }\n\n${wc(metody)}\n}`;
const MOD = (nazwa, ...linie) => `class ${nazwa} extends AbstractModule {\n    @Override\n    protected void configure() {\n${linie.map((l) => '        ' + l).join('\n')}\n    }\n}`;
const I = (nazwa, metoda) => `interface ${nazwa} {\n    ${metoda};\n}`;
const C = (nazwa, interfejs, metoda, cialo) => `class ${nazwa} implements ${interfejs} {\n    public ${metoda} {\n${wc(cialo, 8)}\n    }\n}`;
const PG = I('PaymentGateway', 'void charge(int amount)');
const CARD = C('CardGateway', 'PaymentGateway', 'void charge(int amount)', 'System.out.println("karta: " + amount + " zł");');
const PAYPAL = C('PayPalGateway', 'PaymentGateway', 'void charge(int amount)', 'System.out.println("PayPal: " + amount + " zł");');
const NO = I('Notifier', 'void send(String message)');
const EMAIL = C('EmailNotifier', 'Notifier', 'void send(String message)', 'System.out.println("e-mail: " + message);');
const SMS = C('SmsNotifier', 'Notifier', 'void send(String message)', 'System.out.println("SMS: " + message);');
const LO = I('Logger', 'void log(String text)');
const CONSOLE = C('ConsoleLogger', 'Logger', 'void log(String text)', 'System.out.println("log: " + text);');
const ALERT = K('AlertService', [['Notifier', 'notifier']], 'void alert(String message) {\n    notifier.send("UWAGA " + message);\n}');
const ORDER = K('OrderService', [['PaymentGateway', 'gateway']], 'void placeOrder(int amount) {\n    gateway.charge(amount);\n}');
const ORDER2 = K('OrderService', [['PaymentGateway', 'gateway'], ['Notifier', 'notifier']], 'void placeOrder(int amount) {\n    gateway.charge(amount);\n    notifier.send("opłacono " + amount + " zł");\n}');
const NOTIF = K('NotificationService', [['Notifier', 'notifier']], 'void orderPlaced(String client) {\n    notifier.send("dziękujemy, " + client);\n}');
const CTRL = K('OrderController', [['OrderService', 'orders'], ['NotificationService', 'notifications']], 'int post(String client, int amount) {\n    orders.placeOrder(amount);\n    notifications.orderPlaced(client);\n    return 201;\n}');
// quiz: zagniezdzone klasy w Main (lokalnych klas Guice nie utworzy)
const KLOCKI = `interface Notifier { void send(String message); }
static class Email implements Notifier { public void send(String m) { System.out.println("e-mail " + m); } }
static class Sms implements Notifier { public void send(String m) { System.out.println("SMS " + m); } }
static class Shop {
    private final Notifier notifier;
    @Inject Shop(Notifier notifier) { this.notifier = notifier; }
    void order(String name) { notifier.send(name); }
}
static Injector injector(Module... modules) { return Guice.createInjector(modules); }`;
module.exports = { PAK, IMPORTY, KLOCKI, Z, T, K, MOD, I, C, wc, PG, CARD, PAYPAL, NO, EMAIL, SMS, LO, CONSOLE, ALERT, ORDER, ORDER2, NOTIF, CTRL };
