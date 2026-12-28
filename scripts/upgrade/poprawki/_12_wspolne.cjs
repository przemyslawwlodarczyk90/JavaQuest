// Wspolne klocki rozdzialu 12 Hibernate: cale pliki Main.java z encjami na H2 w pamieci; pytania z sp.hib sprawdza narzedzie hib_spr.cjs
const { Q } = require('./_08_wspolne.cjs');
const wc = (t, n = 4) => t.split('\n').map(l => l && ' '.repeat(n) + l).join('\n');
const PAKIETY = {
  'jakarta.persistence': 'PessimisticLockException TransactionRequiredException PersistenceException LockModeType Version OptimisticLockException Cacheable NamedQueries NamedQuery NamedNativeQuery QueryHint SqlResultSetMapping ConstructorResult ColumnResult Entity Id GeneratedValue GenerationType Table Column ManyToOne OneToMany OneToOne ManyToMany JoinColumn JoinTable Transient Enumerated EnumType Convert AttributeConverter Converter Embeddable Embedded EmbeddedId IdClass AttributeOverride CollectionTable CascadeType FetchType FlushModeType MappedSuperclass Inheritance InheritanceType DiscriminatorColumn DiscriminatorValue SequenceGenerator TableGenerator ElementCollection OrderBy OrderColumn MapsId Basic Lob UniqueConstraint Index EntityManager EntityManagerFactory EntityTransaction EntityGraph PrePersist PreUpdate PostLoad NoResultException NonUniqueResultException EntityNotFoundException NamedEntityGraph NamedAttributeNode NamedSubgraph EntityExistsException PostPersist PostUpdate PreRemove PostRemove EntityListeners LockTimeoutException Tuple TypedQuery StoredProcedureQuery ParameterMode',
  'jakarta.transaction': 'Synchronization',
  'org.hibernate': 'CacheMode DuplicateMappingException QueryParameterException FlushMode JDBCException Session SessionFactory Transaction Hibernate HibernateException InstantiationException MappingException LazyInitializationException NonUniqueObjectException ObjectNotFoundException StaleObjectStateException StatelessSession TransactionException',
  'org.hibernate.graph': 'GraphSemantic',
  'org.hibernate.query': 'NamedQueryValidationException QueryTypeMismatchException Order Page SelectionQuery MutationQuery SemanticException SyntaxException IllegalSelectQueryException IllegalMutationQueryException KeyedPage KeyedResultList NativeQuery',
  'org.hibernate.query.sqm': 'UnknownEntityException PathElementException',
  'jakarta.persistence.criteria': 'CriteriaBuilder CriteriaQuery CriteriaUpdate CriteriaDelete Root Predicate Join JoinType Subquery Expression',
  'jakarta.persistence.metamodel': 'StaticMetamodel SingularAttribute',
  'org.hibernate.query.criteria': 'HibernateCriteriaBuilder JpaCriteriaQuery JpaRoot',
  'org.hibernate.cfg': 'AvailableSettings Configuration',
  'org.hibernate.stat': 'Statistics',
  'org.hibernate.exception': 'ConstraintViolationException DataException SQLGrammarException',
  'org.hibernate.annotations': 'Check OptimisticLock OptimisticLocking OptimisticLockType Cache CacheConcurrencyStrategy ColumnDefault DynamicUpdate BatchSize OnDelete OnDeleteAction IdGeneratorType JdbcTypeCode NaturalId SoftDelete UuidGenerator Fetch FetchMode',
  'org.hibernate.type': 'SqlTypes StandardBasicTypes',
  'org.hibernate.service': 'ServiceRegistry',
  'org.hibernate.boot.registry': 'StandardServiceRegistryBuilder',
  'org.hibernate.engine.spi': 'SessionFactoryImplementor SharedSessionContractImplementor',
  'java.util.concurrent': 'ExecutorService Executors CountDownLatch CyclicBarrier ConcurrentLinkedQueue Callable Future TimeUnit',
  'java.sql': 'Connection DriverManager PreparedStatement ResultSet Statement SQLException',
  'java.util': 'TreeMap NoSuchElementException ArrayList Arrays Base64 Comparator EnumSet HashMap HashSet LinkedHashMap List Map Objects Optional Properties Set UUID',
  'java.util.stream': 'Stream',
  'java.util.concurrent.atomic': 'AtomicInteger',
  'java.util.function': 'Consumer Function Supplier',
  'java.math': 'BigDecimal RoundingMode',
  'java.io': 'IOException Reader Serializable',
  'java.lang.annotation': 'Retention RetentionPolicy',
  'org.hibernate.id': 'IdentifierGenerator',
  'java.nio.file': 'Files Path',
  'org.h2.jdbcx': 'JdbcDataSource',
  'javax.crypto': 'Cipher KeyGenerator SecretKey',
  'javax.crypto.spec': 'GCMParameterSpec',
  'java.security': 'GeneralSecurityException SecureRandom',
  'java.nio': 'ByteBuffer',
  'java.nio.charset': 'StandardCharsets',
  'java.time.format': 'DateTimeFormatter',
  'java.time': 'Duration Instant LocalDate LocalDateTime',
};
const importy = kod => {
  const czysty = kod.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\/\/.*$/gm, '');
  return Object.entries(PAKIETY).flatMap(([p, n]) => n.split(' ').filter(x => new RegExp(`(?<![\\w.])${x}\\b`).test(czysty)).map(x => `import ${p}.${x};`)).sort().join('\n');
};
// E(nazwa, pola, konstruktor z pol, adnotacje): prosta encja z numerem nadawanym przez baze
const ID = '@Id\n@GeneratedValue(strategy = GenerationType.IDENTITY)\nInteger id;';
const E = (nazwa, pola, args = '', adn = '', reszta = '') => `${adn ? adn + '\n' : ''}@Entity\nclass ${nazwa} {\n${wc(ID + '\n' + pola)}\n\n    ${nazwa}() {\n    }${args ? `\n\n    ${nazwa}(${args}) {\n${args.split(', ').map(a => a.split(' ').pop()).map(x => `        this.${x} = ${x};`).join('\n')}\n    }` : ''}${reszta ? '\n\n' + wc(reszta) : ''}\n}`;
const PRODUCT = E('Product', 'String name;\nint price;', 'String name, int price');
const FACTORY = (o = {}) => `static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "${(o.props || {})['hibernate.hbm2ddl.auto'] || 'create'}")${o.sql ? '\n            .setProperty("hibernate.show_sql", "true")' : ''}${Object.entries(o.props || {}).filter(([k]) => k !== 'hibernate.hbm2ddl.auto').map(([k, v]) => `\n            .setProperty("${k}", "${v}")`).join('')};
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}`;
// H(klasy, tresc main, { ent: ['Product'], sql: 1, props, klocki, ex }): caly plik Main.java
const H = (klasy, body, o = {}) => {
  const ent = o.ent || [...klasy.matchAll(/@Entity\n(?:@.*\n)*(?:final |abstract )?class (\w+)/g)].map(x => x[1]);
  const main = o.goly ? body : `try (SessionFactory factory = factory(${ent.map(x => x + '.class').join(', ')})) {\n${wc(body)}\n}`;
  const kod = `${klasy ? klasy + '\n\n' : ''}public class Main {\n${o.goly ? '' : wc(FACTORY(o)) + '\n\n'}${o.klocki ? wc(o.klocki) + '\n\n' : ''}    public static void main(String[] args)${o.ex ? ' throws ' + o.ex : ''} {\n${wc(main, 8)}\n    }\n}`;
  return `${importy(kod)}\n\n${kod}`;
};
// HQ(litera, pytanie, opcje, wyjasnienie, kod, sp): kod dostaje `factory` z encjami modulu (eksport `encje`); wypisany tekst = poprawna opcja albo sp.ocz
const HQ = (l, q, o, w, kod, sp = {}) => Q(l, q, o, w, kod, { hib: 1, ...sp });
module.exports = { Q, HQ, H, E, ID, PRODUCT, FACTORY, importy, wc };
