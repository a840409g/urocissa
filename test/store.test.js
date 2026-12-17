import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore, memoryStorage as memStorage } from '../assets/store.js'
import { jsonRes, htmlRes, files, day } from './helpers.js'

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
  assert.deepEqual(s.getMarks('tech', '2026-12-17'), { read: new Set(['1']), bm: new Set(['2']) })
  assert.deepEqual(s.getMarks('tech', '2026-12-16'), { read: new Set(), bm: new Set(['1']) })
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
  assert.deepEqual(s.getMarks('tech', '2026-12-17').bm, new Set(['1']))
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
  st.setItem('urocissa:news:2026-12-17:1', JSON.stringify({ bm: true, title: 'y', section: 'ai' }))
  const s = createStore({ storage: st, fetchFn: files({}) })
  assert.deepEqual(s.listBookmarks('tech'), [])
})

test('localStorage 裡的壞 JSON 被略過，不讓整頁壞掉', () => {
  const st = memStorage()
  st.setItem('urocissa:tech:2026-12-17:1', '{bad')
  const s = createStore({ storage: st, fetchFn: files({}) })
  assert.deepEqual(s.getMarks('tech', '2026-12-17'), { read: new Set(), bm: new Set() })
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

test('setMark 寫入成功回 true，畫面才不會對每個使用者顯示「無法儲存」', () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  assert.equal(s.setMark('tech', '2026-12-17', '1', 'read', true), true)
})

test('項目 id 叫 constructor 或 __proto__ 時不會被誤判成已讀', () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  const m = s.getMarks('tech', '2026-12-17')
  assert.equal(m.read.has('constructor'), false)
  assert.equal(m.bm.has('__proto__'), false)
})

test('同日 id 排序固定，收藏頁重整後順序不會跳', () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({}) })
  for (const id of ['b', 'a']) s.setMark('tech', '2026-12-17', id, 'bm', true, { title: id, section: 'ai' })
  assert.deepEqual(s.listBookmarks('tech').map((b) => b.id), ['a', 'b'])
})

test('listDays 的 count 不是數字時當 0，不讓畫面出現 NaN', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/tech/index.json': jsonRes({ dates: [{ date: '2026-12-17', count: 'x' }] }) }) })
  assert.deepEqual(await s.listDays('tech'), [{ date: '2026-12-17', count: 0 }])
})

test('listDays 丟掉月份或日期超出範圍的項目，與路由用同一套日期規則', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/tech/index.json': jsonRes({ dates: [{ date: '2026-13-01', count: 1 }, { date: '2026-12-17', count: 1 }] }) }) })
  assert.deepEqual((await s.listDays('tech')).map((d) => d.date), ['2026-12-17'])
})

test('getDay 丟掉格式壞的項目，一則壞掉不拖垮整天', async () => {
  const d = day('2026-12-17', ['1'])
  d.items.push(null, { id: 2, title: 't' }, { id: '3' })
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/tech/2026-12-17.json': jsonRes(d) }) })
  assert.deepEqual((await s.getDay('tech', '2026-12-17')).items.map((i) => i.id), ['1'])
})

test('listDailies 擋掉 id 或 dir 不合規則的項目，避免組出指向外站的連結', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/dailies.json': jsonRes({ dailies: [
    { id: 'tech', name: 'T' }, { id: '/evil.com', name: 'E' }, { id: 'ok', name: 'O', dir: '../x' }, { id: 'Up', name: 'U' },
  ] }) }) })
  assert.deepEqual((await s.listDailies()).map((d) => d.id), ['tech'])
})

test('listDailies 補上 dir 預設值，呼叫端不必各自處理', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/dailies.json': jsonRes({ dailies: [{ id: 'tech', name: 'T' }, { id: 'fin', name: 'F', dir: 'finance' }] }) }) })
  assert.deepEqual((await s.listDailies()).map((d) => d.dir), ['tech', 'finance'])
})

test('listDailies 的 icon 格式不對時換成預設，入口頁不會因此白屏', async () => {
  const s = createStore({ storage: memStorage(), fetchFn: files({ '/data/dailies.json': jsonRes({ dailies: [{ id: 'tech', name: 'T', icon: 5 }] }) }) })
  assert.equal(Array.isArray((await s.listDailies())[0].icon), true)
})

test('瀏覽器存不了資料時，store 標明 persistent 為 false 並改用記憶體', () => {
  const s = createStore({ fetchFn: files({}) })
  assert.equal(s.persistent, false)
  assert.equal(s.setMark('tech', '2026-12-17', '1', 'read', true), true)
  assert.equal(s.getMarks('tech', '2026-12-17').read.has('1'), true)
})
