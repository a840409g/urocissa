export type Inline =
  | { t: 'text'; v: string }
  | { t: 'b'; v: string }
  | { t: 'code'; v: string }
  | { t: 'a'; v: string; href: string }

export type Block =
  | { t: 'h'; level: 2 | 3; inl: Inline[] }
  | { t: 'p'; inl: Inline[] }
  | { t: 'quote'; inl: Inline[] }
  | { t: 'ul'; items: Inline[][] }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] }

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/

export function inline(src: string): Inline[] {
  return src.split(TOKEN).filter(Boolean).map((part): Inline => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return { t: 'b', v: part.slice(2, -2) }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return { t: 'code', v: part.slice(1, -1) }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part)
    if (link) return { t: 'a', v: link[1]!, href: link[2]! }
    return { t: 'text', v: part }
  })
}

const cells = (line: string): string[] => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
const isSep = (line: string): boolean => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(line.trim())
const START = /^(#{1,3}\s|\s*[-*]\s|>|\|)/

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, '\n').split('\n')
  const out: Block[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]!
    if (!line.trim()) { i++; continue }
    const h = /^(#{1,3})\s+(.*)$/.exec(line)
    if (h) { out.push({ t: 'h', level: h[1]!.length === 3 ? 3 : 2, inl: inline(h[2]!.trim()) }); i++; continue }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: Inline[][] = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]!)) items.push(inline(lines[i++]!.replace(/^\s*[-*]\s+/, '').trim()))
      out.push({ t: 'ul', items })
      continue
    }
    if (line.startsWith('>')) {
      const parts: string[] = []
      while (i < lines.length && lines[i]!.startsWith('>')) parts.push(lines[i++]!.replace(/^>\s?/, '').trim())
      out.push({ t: 'quote', inl: inline(parts.join(' ')) })
      continue
    }
    if (line.startsWith('|') && i + 1 < lines.length && isSep(lines[i + 1]!)) {
      const head = cells(line).map(inline)
      i += 2
      const rows: Inline[][][] = []
      while (i < lines.length && lines[i]!.startsWith('|')) rows.push(cells(lines[i++]!).map(inline))
      out.push({ t: 'table', head, rows })
      continue
    }
    const parts: string[] = []
    while (i < lines.length && lines[i]!.trim() && (parts.length === 0 || !START.test(lines[i]!))) parts.push(lines[i++]!.trim())
    out.push({ t: 'p', inl: inline(parts.join(' ')) })
  }
  return out
}
