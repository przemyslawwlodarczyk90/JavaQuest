// Klocki lekcji o MapStruct (13/21-22), wersja 1.6.3.
const { P, wc } = require('./_13_wspolne.cjs');
const PAK = {
  'org.mapstruct': 'AfterMapping BeanMapping BeforeMapping Condition MapperConfig Context InheritConfiguration InheritInverseConfiguration Mapper Mapping MappingTarget Named NullValueMappingStrategy NullValuePropertyMappingStrategy ReportingPolicy SubclassMapping ValueMapping MappingConstants',
  'org.mapstruct.factory': 'Mappers',
  'java.time': 'Duration Instant LocalDate LocalDateTime ZoneOffset',
  'java.time.format': 'DateTimeFormatter',
};
const IMPORTY = 'import org.mapstruct.*;\nimport org.mapstruct.factory.Mappers;\nimport java.util.*;\nimport java.time.*;';
const Z = (b, o = {}) => P(b, { ...o, pak: { ...PAK, ...o.pak } });
const T = (...x) => x.join('\n\n');
// M(nazwa, metody, atrybuty @Mapper)
const M = (nazwa, metody, atr = '') => `@Mapper${atr ? `(${atr})` : ''}\ninterface ${nazwa} {\n${wc(metody)}\n}`;
// BEAN(nazwa, [[typ, pole]]): klasa z pustym konstruktorem, getterami i setterami
const DU = (n) => n[0].toUpperCase() + n.slice(1);
const BEAN = (nazwa, pola) => `class ${nazwa} {\n${pola.map(([t, n]) => `    private ${t} ${n};`).join('\n')}\n\n${pola.map(([t, n]) => `    public ${t} ${t === 'boolean' ? 'is' : 'get'}${DU(n)}() { return ${n}; }\n    public void set${DU(n)}(${t} ${n}) { this.${n} = ${n}; }`).join('\n')}\n}`;
// Pytania z kodem: deklaracje (rekordy, mapper) widoczne w pytaniu, a uruchamiane w osobnej klasie W1, W2..., wiec nazwy moga sie powtarzac.
const quiz = () => {
  const klasy = [];
  const K = (q, o, w, dekl, body) => {
    const n = klasy.length + 1, d = dekl.replace(/^class /gm, 'static class ');
    klasy.push(`static class W${n} {\n${d}\nstatic void q() throws Throwable {\n${body}\n}\n}`);
    return [q, o, w, `${dekl}\n\n${body}`, { kod: `W${n}.q();` }];
  };
  return { K, klasy: () => klasy.join('\n') };
};
module.exports = { PAK, IMPORTY, Z, T, M, BEAN, wc, quiz };
