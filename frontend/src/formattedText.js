// Prosty parser formatowania tresci lekcji. Zwraca dane, a nie HTML, wiec komponent nie potrzebuje
// dangerouslySetInnerHTML. Tresc zawiera tez globy (**/*.java), potegowanie (a ** b) i maski (****),
// dlatego kazdy watpliwy znacznik zostaje zwyklym tekstem.

const WORD = /[\p{L}\p{N}]/u
const isWord = (char) => Boolean(char) && WORD.test(char)

// `kod` albo ``kod z ` w srodku``. Koncowka po znaczniku jest dozwolona (`String`ow), ale nie po kodzie
// ze spacja: komunikaty GNU pisza user `jan' from `group'.
function codeAt(text, start) {
  const fence = text.startsWith('``', start) ? '``' : '`'
  if (text[start + fence.length] === '`' || isWord(text[start - 1])) return null
  const end = text.indexOf(fence, start + fence.length)
  if (end === -1) return null
  const raw = text.slice(start + fence.length, end)
  if (!raw.trim() || raw.includes('\n')) return null
  if (fence === '`' && (/^\s/.test(raw) || (/\s/.test(raw) && isWord(text[end + 1])))) return null
  return { end: end + fence.length, node: { type: 'code', text: fence === '``' ? raw.trim() : raw } }
}

// Znacznik otwierajacy przylega do tresci, a z lewej nie dotyka slowa ani fragmentu sciezki.
function opensEmphasis(text, start, mark) {
  const before = text[start - 1] ?? ' '
  const first = text[start + mark.length] ?? ' '
  if (/[\p{L}\p{N}*\\]/u.test(before)) return false
  if (mark === '*') return before !== '/' && /[\p{L}\p{N}„"(]/u.test(first)
  if (before === '/') return isWord(first)
  if (first === '/') return isWord(text[start + 3])
  return !/[\s*']/.test(first)
}

function emphasisAt(text, start, italics) {
  const mark = text.startsWith('**', start) ? '**' : '*'
  if ((mark === '*' && !italics) || !opensEmphasis(text, start, mark)) return null
  const first = start + mark.length
  for (let i = first; i < text.length; i++) {
    if (text.startsWith('\n\n', i)) return null
    if (text[i] === '`') {
      const code = codeAt(text, i)
      if (code) i = code.end - 1
      continue
    }
    if (!text.startsWith(mark, i)) continue
    // "**tekst *kursywa***": najpierw zamyka sie kursywa.
    if (mark === '**' && text[i + 2] === '*' && text[i + 3] !== '*') i++
    const before = text[i - 1]
    const after = text[i + mark.length]
    const closes = !/[\s/]/.test(before) && !isWord(after) && after !== '*' && after !== '/'
    if (closes && (mark === '**' || /[\p{L}\p{N}.!?”")…`]/u.test(before))) {
      const children = parseInline(text.slice(first, i), { bold: true, italics })
      return { end: i + mark.length, node: { type: mark === '**' ? 'strong' : 'em', children } }
    }
    if (mark === '*' && text[i + 1] !== '*') return null
    i += mark.length - 1
  }
  return null
}

/** Tekst -> [{ type: 'text' | 'code', text }, { type: 'strong' | 'em', children }] */
export function parseInline(text, { bold = false, italics = false } = {}) {
  const nodes = []
  let plain = 0
  for (let i = 0; i < text.length;) {
    let match = null
    if (text[i] === '`') match = codeAt(text, i)
    else if (bold && text[i] === '*') match = emphasisAt(text, i, italics)
    if (match) {
      if (i > plain) nodes.push({ type: 'text', text: text.slice(plain, i) })
      nodes.push(match.node)
      i = plain = match.end
    } else {
      // Caly ciag tych samych znakow to jeden znacznik: bez tego "**" probowaloby jeszcze raz jako "*".
      const char = text[i++]
      if (char === '*' || char === '`') while (text[i] === char) i++
    }
  }
  if (plain < text.length) nodes.push({ type: 'text', text: text.slice(plain) })
  return nodes
}

const trimLines = (text) => text.replace(/^\n+|\s+$/g, '')

/** Bloki ``` (z opcjonalna nazwa jezyka) i tekst miedzy nimi. Ostatni blok moze nie miec zamkniecia. */
export function splitFences(text) {
  const parts = []
  let last = 0
  for (const match of text.matchAll(/^[ \t]*```[\w-]*[ \t]*\n([\s\S]*?)(?:\n?^[ \t]*```[ \t]*$|$(?![\s\S]))/gm)) {
    const before = trimLines(text.slice(last, match.index))
    if (before) parts.push({ type: 'text', text: before })
    parts.push({ type: 'pre', text: match[1] })
    last = match.index + match[0].length
  }
  const rest = last ? trimLines(text.slice(last)) : text
  if (rest) parts.push({ type: 'text', text: rest })
  return parts
}

function itemAt(line = '') {
  const match = /^( *)(?:[-•]|(\d{1,2})[.)]) +(\S.*)$/.exec(line)
  return match && { indent: match[1].length, number: match[2] ? Number(match[2]) : null, text: match[3] }
}

// Lista to co najmniej dwa punkty tego samego rodzaju; numerowana musi isc po kolei ("2017. rok" to nie punkt).
// Wiersze wciete glebiej niz punkt naleza do niego i moga byc lista zagniezdzona.
function listAt(lines, start) {
  const base = itemAt(lines[start])
  if (!base || base.indent > 3) return null
  const items = []
  let i = start
  while (i < lines.length) {
    const item = itemAt(lines[i])
    const previous = items.at(-1)
    const fits = item && item.indent === base.indent && (item.number === null) === (base.number === null)
      && (!previous || item.number === null || item.number === previous.number + 1)
    if (fits) {
      items.push({ number: item.number, lines: [item.text] })
      i++
    } else if (previous && lines[i].trim() && lines[i].search(/\S/) > base.indent) {
      previous.lines.push(lines[i])
      i++
    } else if (previous && !lines[i].trim() && itemAt(lines[i + 1])?.indent === base.indent) {
      i++
    } else break
  }
  return items.length > 1 ? { end: i, ordered: base.number !== null, items } : null
}

function parseLines(lines, italics) {
  const blocks = []
  let paragraph = []
  const flush = () => {
    const body = trimLines(paragraph.join('\n'))
    if (body) blocks.push({ type: 'p', children: parseInline(body, { bold: true, italics }) })
    paragraph = []
  }
  for (let i = 0; i < lines.length;) {
    const list = listAt(lines, i)
    if (list) {
      flush()
      blocks.push({
        type: list.ordered ? 'ol' : 'ul',
        items: list.items.map(({ number, lines: own }) => {
          const nested = own.slice(1)
          const indent = Math.min(...nested.map((line) => line.search(/\S/)))
          return { number, blocks: parseLines([own[0], ...nested.map((line) => line.slice(indent))], italics) }
        }),
      })
      i = list.end
    } else {
      if (lines[i].trim()) paragraph.push(lines[i])
      else flush()
      i++
    }
  }
  flush()
  return blocks
}

/** Tekst -> [{ type: 'p', children }, { type: 'pre', text }, { type: 'ul' | 'ol', items: [{ number, blocks }] }] */
export function parseBlocks(text, { italics = false } = {}) {
  return splitFences(text).flatMap((part) => (part.type === 'pre' ? [part] : parseLines(part.text.split('\n'), italics)))
}
