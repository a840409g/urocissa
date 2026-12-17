import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../assets/store.js'

const memStorage = () => {
  const m = new Map()
  return {
    get length() { return m.size },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  }
}

const jsonRes = (body, ok = true) => ({ ok, status: ok ? 200 : 404, headers: { get: () => 'application/json' }, json: async () => body })
const htmlRes = () => ({ ok: true, status: 200, headers: { get: () => 'text/html' }, json: async () => { throw new SyntaxError('not json') } })

const files = (map) => async (url) => (url in map ? map[url] : { ok: false, status: 404, headers: { get: () => 'text/plain' }, json: async () => { throw new Error('404') } })

const day = (date, ids = ['1']) => ({ daily: 'tech', date, title: date, items: ids.map((id) => ({ id, section: 'ai', title: 't' + id, summary: 's', url: 'https://x.example/' + id, source: 'x' })) })

test('listDays 新到舊排序，並丟掉格式壞掉的項目而不是整頁壞掉', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({
    '/data/tech/index.json': jsonRes({ dates: [{ date: '2026-12-15', count: 5 }, { date: 'bad', count: 1 }, { date: '2026-12-17', count: 8 }, { count: 2 }] }),
  }) })
  assert.deepEqual((await s.listDays('tech')).map((d) => d.date), ['2026-12-17', '2026-12-15'])
})

test('listDays 讀不到索引時回報錯誤，不回空陣列假裝沒有日報', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  await assert.rejects(() => s.listDays('tech'), /index\.json.*404/)
})

test('getDay 取回該日內容', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/tech/2026-12-17.json': jsonRes(day('2026-12-17', ['1', '2'])) }) })
  const d = await s.getDay('tech', '2026-12-17')
  assert.equal(d.items.length, 2)
})

test('getDay 遇到 Pages 把不存在的檔導回 index.html（200 加 HTML）時，要當成不存在', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/tech/2099-01-01.json': htmlRes() }) })
  await assert.rejects(() => s.getDay('tech', '2099-01-01'), /2099-01-01/)
})

test('getDay 拒絕日期與檔名對不上或缺 items 的壞檔', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({
    '/data/tech/2026-12-17.json': jsonRes(day('2026-12-16')),
    '/data/tech/2026-12-16.json': jsonRes({ daily: 'tech', date: '2026-12-16' }),
  }) })
  await assert.rejects(() => s.getDay('tech', '2026-12-17'))
  await assert.rejects(() => s.getDay('tech', '2026-12-16'))
})

test('已讀與收藏寫入後能讀回，且不同日期互不影響', () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  s.setMark('tech', '2026-12-17', '1', 'read', true)
  s.setMark('tech', '2026-12-17', '2', 'bm', true, { title: 'T2', section: 'ai' })
  s.setMark('tech', '2026-12-16', '1', 'bm', true, { title: 'T1', section: 'agent' })
  assert.deepEqual(s.getMarks('tech', '2026-12-17'), { read: { 1: true }, bm: { 2: true } })
  assert.deepEqual(s.getMarks('tech', '2026-12-16'), { read: {}, bm: { 1: true } })
})

test('取消標記後，兩種標記都沒了就不留殘資料', () => {
  const st = memStorage()
  const s = createStore({ storage: st, fetchFn: files({}) })
  s.setMark('tech', '2026-12-17', '1', 'read', true)
  s.setMark('tech', '2026-12-17', '1', 'read', false)
  assert.equal(st.length, 0)
})

test('取消已讀不會把同一則的收藏一起洗掉', () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  s.setMark('tech', '2026-12-17', '1', 'bm', true, { title: 'T', section: 'ai' })
  s.setMark('tech', '2026-12-17', '1', 'read', true)
  s.setMark('tech', '2026-12-17', '1', 'read', false)
  assert.deepEqual(s.getMarks('tech', '2026-12-17').bm, { 1: true })
})

test('listBookmarks 跨日期、新到舊，帶標題快照所以不必讀每一天的檔', () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  s.setMark('tech', '2026-12-15', '3', 'bm', true, { title: 'A', section: 'ai' })
  s.setMark('tech', '2026-12-17', '1', 'bm', true, { title: 'B', section: 'sec' })
  s.setMark('tech', '2026-12-17', '2', 'read', true)
  assert.deepEqual(s.listBookmarks('tech'), [
    { date: '2026-12-17', id: '1', title: 'B', section: 'sec' },
    { date: '2026-12-15', id: '3', title: 'A', section: 'ai' },
  ])
})

test('別的日報與別的網站存的 key 不會被讀進來', () => {
  const st = memStorage()
  st.setItem('other:tech:2026-12-17:1', JSON.stringify({ bm: true, title: 'x', section: 'ai' }))
  st.setItem('urocissa:finance:2026-12-17:1', JSON.stringify({ bm: true, title: 'y', section: 'ai' }))
  const s = createStore({ storage: st, fetchFn: files({}) })
  assert.deepEqual(s.listBookmarks('tech'), [])
})

test('localStorage 裡的壞 JSON 被略過，不讓整頁壞掉', () => {
  const st = memStorage()
  st.setItem('urocissa:tech:2026-12-17:1', '{bad')
  const s = createStore({ storage: st, fetchFn: files({}) })
  assert.deepEqual(s.getMarks('tech', '2026-12-17'), { read: {}, bm: {} })
  assert.deepEqual(s.listBookmarks('tech'), [])
})

test('storage 不可用（隱私模式）時 setMark 回報失敗，讓畫面能提示而不是假裝存了', () => {
  const broken = { ...memStorage(), setItem: () => { throw new Error('quota') } }
  const s = createStore({ storage: broken, fetchFn: files({}) })
  assert.equal(s.setMark('tech', '2026-12-17', '1', 'read', true), false)
})

test('listDailies 讀登記檔，缺 id 或 name 的項目被丟掉，頁面不用處理壞資料', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({
    '/data/dailies.json': jsonRes({ dailies: [{ id: 'tech', name: '技術日報', dir: 'tech', icon: ['a', 'b'] }, { id: 'x' }, { name: 'y' }, null] }),
  }) })
  assert.deepEqual((await s.listDailies()).map((d) => d.id), ['tech'])
})

test('listDailies 讀不到登記檔時回報錯誤，不回空陣列假裝一個日報都沒有', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  await assert.rejects(() => s.listDailies(), /dailies\.json.*404/)
})
