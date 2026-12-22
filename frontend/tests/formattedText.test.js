import test from 'node:test'
import assert from 'node:assert/strict'
import { parseBlocks, parseInline, splitFences } from '../src/formattedText.js'

const text = (value) => ({ type: 'text', text: value })
const code = (value) => ({ type: 'code', text: value })
const rich = { bold: true, italics: true }

test('globy, potęgowanie i maski zostają zwykłym tekstem', () => {
  for (const raw of [
    'Wzorzec **/*.java i **/*Test.class', 'Reguła /api/** przed /api/admin/**', '2 ** 3 oraz 2**3=8, 2**2=4',
    'karta **** **** **** 1111', 'usuń *.log i *.tmp', '**/generated/**', 'UN/**/ION', '/** opis */',
  ]) assert.deepEqual(parseInline(raw, rich), [text(raw)], raw)
})

test('pogrubienie i kursywa mogą zawierać kod i siebie nawzajem', () => {
  assert.deepEqual(parseInline('**`-f`** — siła', rich), [{ type: 'strong', children: [code('-f')] }, text(' — siła')])
  assert.deepEqual(parseInline('**tryb *recovery***', rich),
    [{ type: 'strong', children: [text('tryb '), { type: 'em', children: [text('recovery')] }] }])
  assert.deepEqual(parseInline('10.13.0.13/**28**', rich), [text('10.13.0.13/'), { type: 'strong', children: [text('28')] }])
  assert.deepEqual(parseInline('**ważne**'), [text('**ważne**')])
})

test('kod w linii: końcówka fleksyjna, podwójny znacznik i komunikaty GNU', () => {
  assert.deepEqual(parseInline('dwa `String`ów'), [text('dwa '), code('String'), text('ów')])
  assert.deepEqual(parseInline('znak `` ` `` tutaj'), [text('znak '), code('`'), text(' tutaj')])
  for (const raw of ["Removing user `jan' from group `dev'", 'Co oznacza znak ` w I`EX?', 'zwykły ` znak']) {
    assert.deepEqual(parseInline(raw), [text(raw)], raw)
  }
})

test('listy: kolejne numery, zagnieżdżenie i zwykłe zdania z liczbą', () => {
  const [list] = parseBlocks('1. raz\n   - a\n   - b\n\n2. dwa')
  assert.equal(list.type, 'ol')
  assert.deepEqual(list.items.map((item) => item.number), [1, 2])
  assert.equal(list.items[0].blocks[1].type, 'ul')
  assert.deepEqual(parseBlocks('2017. Atak ruszył w maju.').map((block) => block.type), ['p'])
  assert.deepEqual(parseBlocks('Wstęp\n- a\n- b\nKoniec\n\nDrugi').map((block) => block.type), ['p', 'ul', 'p', 'p'])
})

test('blok ``` oddziela kod od tekstu', () => {
  assert.deepEqual(splitFences('Ile?\n```java\nint a = 1;\n```\nPodaj wynik.'),
    [text('Ile?'), { type: 'pre', text: 'int a = 1;' }, text('Podaj wynik.')])
  assert.deepEqual(splitFences('Ile?\n```java\nint a;\n}'), [text('Ile?'), { type: 'pre', text: 'int a;\n}' }])
  assert.deepEqual(splitFences('bez bloku'), [text('bez bloku')])
})
