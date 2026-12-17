const DATE = /^\d{4}-\d{2}-\d{2}$/
const PREFIX = 'urocissa'
const KINDS = ['read', 'bm']

const isDate = (v) => typeof v === 'string' && DATE.test(v)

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

export function createStore({ fetchFn = (...a) => fetch(...a), storage, base = '/data' }) {
  const markKey = (daily, date, id) => `${PREFIX}:${daily}:${date}:${id}`

  const readMark = (key) => {
    try {
      const v = JSON.parse(storage.getItem(key))
      return v && typeof v === 'object' ? v : null
    } catch {
      return null
    }
  }

  const eachMark = (daily, fn) => {
    const head = `${PREFIX}:${daily}:`
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (!key || !key.startsWith(head)) continue
      const [date, ...idParts] = key.slice(head.length).split(':')
      const v = readMark(key)
      if (isDate(date) && v) fn(date, idParts.join(':'), v)
    }
  }

  return {
    async listDailies() {
      const reg = await fetchJson(fetchFn, `${base}/dailies.json`)
      if (!reg || !Array.isArray(reg.dailies)) throw new Error('dailies.json 格式不對')
      return reg.dailies.filter((d) => d && typeof d.id === 'string' && typeof d.name === 'string')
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
      return d
    },

    getMarks(daily, date) {
      const out = { read: {}, bm: {} }
      eachMark(daily, (d, id, v) => {
        if (d !== date) return
        for (const k of KINDS) if (v[k]) out[k][id] = true
      })
      return out
    },

    // 回傳 false 代表沒存成功（隱私模式或容量滿），畫面要提示而不是假裝存了
    setMark(daily, date, id, kind, value, snapshot = {}) {
      const key = markKey(daily, date, id)
      const prev = readMark(key) || {}
      const next = { ...prev, [kind]: value, ...(kind === 'bm' && value ? { title: snapshot.title, section: snapshot.section } : {}) }
      try {
        if (KINDS.some((k) => next[k])) storage.setItem(key, JSON.stringify(next))
        else storage.removeItem(key)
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
