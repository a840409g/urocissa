export const SITE = '個人日報網'
export const SECTIONS: Record<string, string> = { ai: 'AI 工具與平台更新', agent: 'Agent 開發實務', arch: '架構與系統設計', sec: '安全公告', radar: '新技術雷達' }
export const SHORT: Record<string, string> = { ai: 'AI 工具', agent: 'Agent', arch: '架構', sec: '安全', radar: '雷達' }
export const SECTION_ORDER = Object.keys(SECTIONS)

const FIN_SECTIONS: Record<string, string> = { us: '美股與國際盤', tw: '台股昨日盤勢', theme: '題材', macro: '總經與央行', corp: '公司與財報' }
const FIN_SHORT: Record<string, string> = { us: '美股', tw: '台股', theme: '題材', macro: '總經', corp: '公司' }
const BY_THEME: Record<string, { sections: Record<string, string>; short: Record<string, string> }> = {
  tech: { sections: SECTIONS, short: SHORT },
  finance: { sections: FIN_SECTIONS, short: FIN_SHORT },
}
export const THEMES = Object.keys(BY_THEME)
const themeOf = (theme: string | undefined) => BY_THEME[theme !== undefined && Object.hasOwn(BY_THEME, theme) ? theme : 'tech']!
export const sectionsOf = (theme?: string): Record<string, string> => themeOf(theme).sections
export const shortOf = (theme?: string): Record<string, string> => themeOf(theme).short
export const orderOf = (theme?: string): string[] => Object.keys(sectionsOf(theme))

const DOW = '日一二三四五六'

export const md = (date: string): string => { const [, m, d] = date.split('-'); return `${Number(m)}/${Number(d)}` }
export const dowOf = (date: string): string => '週' + DOW[new Date(`${date}T00:00:00`).getDay()]
export const named = (map: Record<string, string>, key: string): string => (Object.hasOwn(map, key) ? map[key]! : key)
export const bySection = <T extends { section: string }>(items: T[], theme?: string): T[] => {
  const order = orderOf(theme)
  const rank = (s: string): number => (order.includes(s) ? order.indexOf(s) : order.length)
  return [...items].sort((a, b) => rank(a.section) - rank(b.section))
}

export const pickOf = <T extends { id: string; section: string }>(items: T[], pick?: string, theme?: string): T | undefined => items.find((i) => i.id === pick) ?? bySection(items, theme)[0]

export const ENTRY_MAX = 6
export function headlines<T extends { id: string; section: string }>(items: T[], pick: string | undefined, max: number, theme?: string): { shown: T[]; rest: number } {
  const others = bySection(items.filter((i) => i.id !== pick), theme)
  const nthInSection = (at: number): number => others.slice(0, at).filter((o) => o.section === others[at]!.section).length
  const chosen = new Set(
    others.map((_, at) => ({ at, nth: nthInSection(at) })).sort((a, b) => a.nth - b.nth || a.at - b.at).slice(0, max).map((x) => x.at),
  )
  return { shown: others.filter((_, at) => chosen.has(at)), rest: others.length - chosen.size }
}
