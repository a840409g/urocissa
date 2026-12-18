import { isDate, isId, isName } from './rules.ts'
import type { Bookmark, Daily, Day, DayEntry, MarkKind, Marks } from '../types.ts'

export interface Storage {
  readonly length: number
  key(i: number): string | null
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
}
type FetchFn = (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown>; text(): Promise<string> }>
interface Snapshot { title?: string; section?: string }
type Rec = Record<string, unknown>

const PREFIX = 'urocissa'
const KINDS: MarkKind[] = ['read', 'bm']
const DEFAULT_ICON: [string, string] = ['M5 7l5 5-5 5', 'M13 17h6']

export function memoryStorage(): Storage {
  const m = new Map<string, string>()
  return {
    get length() { return m.size },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  }
}

// 隱私模式下取 localStorage 會丟例外，這時改用記憶體並標明不會保留
function browserStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

async function fetchJson(fetchFn: FetchFn, url: string): Promise<unknown> {
  const res = await fetchFn(url)
  if (!res.ok) throw new Error(`讀不到 ${url}（${res.status}）`)
  try {
    return await res.json()
  } catch {
    // Pages 的 /* 轉址會把不存在的檔回成 200 加 index.html，解析失敗就當不存在
    throw new Error(`${url} 不是合法的 JSON`)
  }
}

const validItem = (i: any): boolean => i && typeof i === 'object' && typeof i.id === 'string' && typeof i.title === 'string' && typeof i.section === 'string'
const validIcon = (v: unknown): v is [string, string] => Array.isArray(v) && v.length === 2 && v.every((p) => typeof p === 'string')

export interface StoreOptions { fetchFn?: FetchFn; storage?: Storage | null; base?: string }

export function createStore({ fetchFn = (url) => fetch(url), storage = browserStorage(), base = '/data' }: StoreOptions = {}) {
  const persistent = storage !== null
  const store = storage ?? memoryStorage()
  const markKey = (daily: string, date: string, id: string) => `${PREFIX}:${daily}:${date}:${id}`

  const readMark = (key: string): Rec | null => {
    try {
      const v = JSON.parse(store.getItem(key) as string)
      return v && typeof v === 'object' ? v : null
    } catch {
      return null
    }
  }

  const eachMark = (daily: string, fn: (date: string, id: string, v: Rec) => void) => {
    const head = `${PREFIX}:${daily}:`
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i)
      if (!key || !key.startsWith(head)) continue
      const [date, ...idParts] = key.slice(head.length).split(':')
      const v = readMark(key)
      if (isDate(date) && v) fn(date, idParts.join(':'), v)
    }
  }

  return {
    persistent,

    async listDailies(): Promise<Daily[]> {
      const reg = (await fetchJson(fetchFn, `${base}/dailies.json`)) as any
      if (!reg || !Array.isArray(reg.dailies)) throw new Error('dailies.json 格式不對')
      return reg.dailies
        .filter((d: any) => d && isName(d.id) && typeof d.name === 'string' && (d.dir === undefined || isName(d.dir)))
        .map((d: any) => ({ ...d, dir: d.dir ?? d.id, icon: validIcon(d.icon) ? d.icon : DEFAULT_ICON }))
    },

    async listDays(daily: string): Promise<DayEntry[]> {
      const idx = (await fetchJson(fetchFn, `${base}/${daily}/index.json`)) as any
      if (!idx || !Array.isArray(idx.dates)) throw new Error(`${daily} 的 index 格式不對`)
      return idx.dates
        .filter((d: any) => d && isDate(d.date))
        .map((d: any) => ({ date: d.date, count: Number(d.count) || 0 }))
        .sort((a: DayEntry, b: DayEntry) => (a.date < b.date ? 1 : -1))
    },

    async getDay(daily: string, date: string): Promise<Day> {
      const d = (await fetchJson(fetchFn, `${base}/${daily}/${date}.json`)) as any
      if (!d || d.date !== date || !Array.isArray(d.items)) throw new Error(`${date} 的日報格式不對`)
      return { ...d, items: d.items.filter(validItem) }
    },

    async getBody(daily: string, date: string, id: string): Promise<string> {
      if (!isName(daily) || !isDate(date) || !isId(id)) throw new Error('全文網址不合法')
      const url = `${base}/${daily}/${date}/${id}.md`
      const res = await fetchFn(url)
      if (!res.ok) throw new Error(`讀不到 ${url}（${res.status}）`)
      const text = await res.text()
      // 不存在的檔會被回成 200 加 index.html，開頭是標籤就當不存在
      if (/^\s*</.test(text)) throw new Error(`${url} 不是 Markdown`)
      return text
    },

    getMarks(daily: string, date: string): Marks {
      const out: Marks = { read: new Set(), bm: new Set() }
      eachMark(daily, (d, id, v) => {
        if (d !== date) return
        for (const k of KINDS) if (v[k]) out[k].add(id)
      })
      return out
    },

    // 回傳 false 代表沒存成功（容量滿或被禁止），畫面要提示而不是假裝存了
    setMark(daily: string, date: string, id: string, kind: MarkKind, value: boolean, snapshot: Snapshot = {}): boolean {
      const key = markKey(daily, date, id)
      const prev = readMark(key) || {}
      const next: Rec = { ...prev, [kind]: value, ...(kind === 'bm' && value ? { title: snapshot.title, section: snapshot.section } : {}) }
      try {
        if (KINDS.some((k) => next[k])) store.setItem(key, JSON.stringify(next))
        else store.removeItem(key)
        return true
      } catch {
        return false
      }
    },

    listBookmarks(daily: string): Bookmark[] {
      const out: Bookmark[] = []
      eachMark(daily, (date, id, v) => {
        if (v.bm) out.push({ date, id, title: String(v.title ?? ''), section: String(v.section ?? '') })
      })
      return out.sort((a, b) => (a.date === b.date ? (a.id < b.id ? -1 : 1) : a.date < b.date ? 1 : -1))
    },
  }
}
