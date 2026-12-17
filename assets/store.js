import { isDate } from './date.js'

const PREFIX = 'urocissa'
const KINDS = ['read', 'bm']
const NAME = /^[a-z][a-z0-9-]*$/
const isName = (v) => typeof v === 'string' && NAME.test(v)
const DEFAULT_ICON = ['M5 7l5 5-5 5', 'M13 17h6']

export function memoryStorage() {
  const m = new Map()
  return {
    get length() { return m.size },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  }
}

// 隱私模式下取 localStorage 會丟例外，這時改用記憶體並標明不會保留
function browserStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

async function fetchJson(fetchFn, url) {
  const res = await fetchFn(url)
  if (!res.ok) throw new Error(`讀不到 ${url}（${res.status}）`)
  try {
    return await res.json()
  } catch {
    // Pages 的 /* 轉址會把不存在的檔回成 200 加 index.html，解析失敗就當不存在
    throw new Error(`${url} 不是合法的 JSON`)
  }
}

const validItem = (i) => i && typeof i === 'object' && typeof i.id === 'string' && typeof i.title === 'string' && typeof i.section === 'string'
const validIcon = (v) => Array.isArray(v) && v.length === 2 && v.every((p) => typeof p === 'string')

export function createStore({ fetchFn = (...a) => fetch(...a), storage = browserStorage(), base = '/data' } = {}) {
  const persistent = storage !== null
  const store = storage ?? memoryStorage()
  const markKey = (daily, date, id) => `${PREFIX}:${daily}:${date}:${id}`

  const readMark = (key) => {
    try {
      const v = JSON.parse(store.getItem(key))
      return v && typeof v === 'object' ? v : null
    } catch {
      return null
    }
  }

  const eachMark = (daily, fn) => {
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

    async listDailies() {
      const reg = await fetchJson(fetchFn, `${base}/dailies.json`)
      if (!reg || !Array.isArray(reg.dailies)) throw new Error('dailies.json 格式不對')
      return reg.dailies
        .filter((d) => d && isName(d.id) && typeof d.name === 'string' && (d.dir === undefined || isName(d.dir)))
        .map((d) => ({ ...d, dir: d.dir ?? d.id, icon: validIcon(d.icon) ? d.icon : DEFAULT_ICON }))
    },

    async listDays(daily) {
      const idx = await fetchJson(fetchFn, `${base}/${daily}/index.json`)
      if (!idx || !Array.isArray(idx.dates)) throw new Error(`${daily} 的 index 格式不對`)
      return idx.dates
        .filter((d) => d && isDate(d.date))
        .map((d) => ({ date: d.date, count: Number(d.count) || 0 }))
        .sort((a, b) => (a.date < b.date ? 1 : -1))
    },

    async getDay(daily, date) {
      const d = await fetchJson(fetchFn, `${base}/${daily}/${date}.json`)
      if (!d || d.date !== date || !Array.isArray(d.items)) throw new Error(`${date} 的日報格式不對`)
      return { ...d, items: d.items.filter(validItem) }
    },

    getMarks(daily, date) {
      const out = { read: new Set(), bm: new Set() }
      eachMark(daily, (d, id, v) => {
        if (d !== date) return
        for (const k of KINDS) if (v[k]) out[k].add(id)
      })
      return out
    },

    // 回傳 false 代表沒存成功（容量滿或被禁止），畫面要提示而不是假裝存了
    setMark(daily, date, id, kind, value, snapshot = {}) {
      const key = markKey(daily, date, id)
      const prev = readMark(key) || {}
      const next = { ...prev, [kind]: value, ...(kind === 'bm' && value ? { title: snapshot.title, section: snapshot.section } : {}) }
      try {
        if (KINDS.some((k) => next[k])) store.setItem(key, JSON.stringify(next))
        else store.removeItem(key)
        return true
      } catch {
        return false
      }
    },

    listBookmarks(daily) {
      const out = []
      eachMark(daily, (date, id, v) => {
        if (v.bm) out.push({ date, id, title: String(v.title ?? ''), section: String(v.section ?? '') })
      })
      return out.sort((a, b) => (a.date === b.date ? (a.id < b.id ? -1 : 1) : a.date < b.date ? 1 : -1))
    },
  }
}
