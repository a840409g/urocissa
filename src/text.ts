export const SITE = '個人日報網'
export const SECTIONS: Record<string, string> = { ai: 'AI 工具與平台更新', agent: 'Agent 開發實務', arch: '架構與系統設計', sec: '安全公告', radar: '新技術雷達' }
export const SHORT: Record<string, string> = { ai: 'AI 工具', agent: 'Agent', arch: '架構', sec: '安全', radar: '雷達' }
export const SECTION_ORDER = Object.keys(SECTIONS)

const DOW = '日一二三四五六'

export const md = (date: string): string => { const [, m, d] = date.split('-'); return `${Number(m)}/${Number(d)}` }
export const dowOf = (date: string): string => '週' + DOW[new Date(`${date}T00:00:00`).getDay()]
export const named = (map: Record<string, string>, key: string): string => (Object.hasOwn(map, key) ? map[key]! : key)
const rank = (s: string): number => (SECTION_ORDER.includes(s) ? SECTION_ORDER.indexOf(s) : SECTION_ORDER.length)
export const bySection = <T extends { section: string }>(items: T[]): T[] => [...items].sort((a, b) => rank(a.section) - rank(b.section))
