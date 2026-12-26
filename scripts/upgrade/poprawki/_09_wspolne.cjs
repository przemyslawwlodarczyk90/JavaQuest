// Wspolne klocki rozdzialu 09 JDBC: programy na H2 w pamieci, pytania z gotowym `connection` sprawdzane narzedziem jdbc_spr.cjs
const { auto, T, A, P, tab, S, Q, main, wciecie, metoda, KL } = require('./_08_wspolne.cjs');
const opis = tabele => tabele.map(t => t.opis.replace(/^-- /gm, '// ')).join('');
// J(litera, pytanie, opcje, wyjasnienie, kod Javy, tabele, sp): opcja poprawna = wypisany tekst albo sp.ocz, np. 'BLAD 42S02'
const J = (l, q, o, w, kod, tabele = [], sp = {}) => Q(l, q, o, w, opis(tabele) + kod, { jdbc: 1, przed: tabele.map(t => t.sql).join(''), ...sp });
// M: program z polaczeniem do prywatnej bazy; klocki = metody i rekordy przed main
const M = (start, body, klocki = '', dod = []) => A(klocki, `try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {\n${start ? `    try (Statement setup = connection.createStatement()) {\n        setup.execute(${T(start, 16)});\n    }\n` : ''}${wciecie(body, 4)}\n}`, 'Exception', dod);
module.exports = { auto, T, A, P, M, J, tab, S, Q, main, wciecie, metoda, KL };
