import { parseBlocks, parseInline, splitFences } from '../formattedText'

const TAGS = { code: 'code', strong: 'strong', em: 'em' }

function Inline({ nodes }) {
  return nodes.map((node, index) => {
    if (node.type === 'text') return node.text
    const Tag = TAGS[node.type]
    return <Tag key={index}>{node.children ? <Inline nodes={node.children} /> : node.text}</Tag>
  })
}

function Blocks({ blocks }) {
  return blocks.map((block, index) => {
    if (block.type === 'pre') return <pre key={index}>{block.text}</pre>
    if (block.type === 'p') return <p key={index}><Inline nodes={block.children} /></p>
    const List = block.type
    return (
      <List key={index} start={block.type === 'ol' ? block.items[0].number : undefined}>
        {block.items.map((item, i) => <li key={i}><Blocks blocks={item.blocks} /></li>)}
      </List>
    )
  })
}

/** Teoria i wyjaśnienia: akapity, listy, pogrubienie, kod. `italics` tylko w teorii, bo w quizach `*` to zwykle glob. */
export default function FormattedText({ text, italics = false }) {
  return <div className="formatted-text"><Blocks blocks={parseBlocks(text, { italics })} /></div>
}

// W torach JavaScript i React odwrotny apostrof w pytaniach i zadaniach należy do szablonu tekstowego.
const literalTicks = (chapterSlug) => /^_(js|react)_/.test(chapterSlug ?? '')

/** Pytanie, odpowiedź, nagłówek, podpowiedź: tylko kod w linii, reszta tekstu dosłownie. */
export function InlineText({ text, chapterSlug }) {
  return !text || literalTicks(chapterSlug) ? text : <Inline nodes={parseInline(text)} />
}

/** Treść zadania: kod w linii oraz bloki ```. */
export function PromptText({ text, chapterSlug, className }) {
  return splitFences(text).map((part, index) => part.type === 'pre'
    ? <pre key={index} className="formatted-pre">{part.text}</pre>
    : <p key={index} className={className}><InlineText text={part.text} chapterSlug={chapterSlug} /></p>)
}
