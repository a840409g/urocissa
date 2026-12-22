import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore, memoryStorage } from '../src/data/store.ts'
import { load } from '../src/data/load.ts'
import { jsonRes, files, day, dailies } from './helpers.ts'

const idx = (...dates) => jsonRes({ dates: dates.map((date) => ({ date, count: 1 })) })
const mk = (map) => createStore({ storage: memoryStorage(), fetchFn: files({ '/data/dailies.json': jsonRes(dailies), ...map }) })

test('入口頁每個日報一塊，帶最新一天的內容', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17', '2026-12-16'), '/data/tech/2026-12-17.json': jsonRes(day('2026-12-17')) }), { view: 'entry' })
  assert.equal(vm.panels.length, 1)
  assert.equal(vm.panels[0].day.date, '2026-12-17')
})

test('最新一天的檔壞掉時退回前一份好的，不讓入口頁整塊空掉', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17', '2026-12-16'), '/data/tech/2026-12-16.json': jsonRes(day('2026-12-16')) }), { view: 'entry' })
  assert.equal(vm.panels[0].day.date, '2026-12-16')
})

test('索引讀不到時該塊標錯誤，其他部分照常', async () => {
  const vm = await load(mk({}), { view: 'entry' })
  assert.ok(vm.panels[0].err)
  assert.equal(vm.panels[0].day, null)
})

test('登記檔讀不到時整頁回報錯誤', async () => {
  const vm = await load(createStore({ storage: memoryStorage(), fetchFn: files({}) }), { view: 'entry' })
  assert.ok(vm.err)
})

test('沒登記的日報，或沒有畫面的主題，都當找不到頁', async () => {
  assert.equal((await load(mk({}), { view: 'day', daily: 'nope', date: null })).kind, 'notfound')
  const s = createStore({ storage: memoryStorage(), fetchFn: files({ '/data/dailies.json': jsonRes({ dailies: [{ id: 'fin', name: 'F', theme: 'fin' }] }) }) })
  assert.equal((await load(s, { view: 'day', daily: 'fin', date: null })).kind, 'notfound')
})

test('/tech 不指定日期時顯示最新一份好的', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17', '2026-12-16'), '/data/tech/2026-12-16.json': jsonRes(day('2026-12-16')) }), { view: 'day', daily: 'tech', date: null })
  assert.equal(vm.date, '2026-12-16')
  assert.ok(!vm.err)
})

test('指定日期的檔壞掉時回報錯誤，不偷換成別天，避免看錯日期', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17', '2026-12-16'), '/data/tech/2026-12-16.json': jsonRes(day('2026-12-16')) }), { view: 'day', daily: 'tech', date: '2026-12-17' })
  assert.ok(vm.err)
  assert.equal(vm.day, null)
})

test('指定的日期不在索引裡（例如週末）標成 missing', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17') }), { view: 'day', daily: 'tech', date: '2026-12-13' })
  assert.equal(vm.missing, '2026-12-13')
})

test('日報還沒有任何一天時回空清單，頁面顯示「還沒有日報」而不是錯誤', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx() }), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(vm.days, [])
  assert.equal(vm.err, undefined)
})

test('收藏頁讀不到日期索引時仍列出收藏，並帶出錯誤讓畫面提示', async () => {
  const s = mk({})
  s.setMark('tech', '2026-12-17', '1', 'bm', true, { title: 'T', section: 'ai' })
  const vm = await load(s, { view: 'bm', daily: 'tech' })
  assert.equal(vm.bookmarks.length, 1)
  assert.ok(vm.daysErr)
})

test('登記檔讀不到時，任何網址都退回入口頁的錯誤畫面，不帶著缺少日報資料的 vm 去畫日報頁', async () => {
  const s = createStore({ storage: memoryStorage(), fetchFn: files({}) })
  for (const rt of [{ view: 'day', daily: 'tech', date: null }, { view: 'bm', daily: 'tech' }]) {
    const vm = await load(s, rt)
    assert.equal(vm.kind, 'fail')
    assert.ok(vm.err)
  }
})

test('所有日期的檔都壞掉時回報錯誤，不回沒有內容的成功', async () => {
  const map = { '/data/tech/index.json': idx('2026-12-17', '2026-12-16') }
  const day1 = await load(mk(map), { view: 'day', daily: 'tech', date: null })
  assert.ok(day1.err)
  assert.equal(day1.day, null)
  assert.ok((await load(mk(map), { view: 'entry' })).panels[0].err)
})

test('往回找好的一天最多試 3 份，索引被灌爆時不會連發幾百個請求', async () => {
  const dates = ['2026-12-17', '2026-12-16', '2026-12-15', '2026-12-14', '2026-12-11']
  const map = { '/data/dailies.json': jsonRes(dailies), '/data/tech/index.json': idx(...dates), '/data/tech/2026-12-11.json': jsonRes(day('2026-12-11')) }
  let calls = 0
  const s = createStore({ storage: memoryStorage(), fetchFn: async (u) => { calls++; return files(map)(u) } })
  const vm = await load(s, { view: 'day', daily: 'tech', date: null })
  assert.ok(vm.err)
  assert.ok(calls <= 2 + 3, `請求數 ${calls}`)
})

test('退回前一份時標出被跳過的日期，網站不會默默顯示舊內容', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17', '2026-12-16'), '/data/tech/2026-12-16.json': jsonRes(day('2026-12-16')) }), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(vm.skipped, ['2026-12-17'])
})

test('沒有跳過任何一天時 skipped 是空的，畫面不會誤報', async () => {
  const vm = await load(mk({ '/data/tech/index.json': idx('2026-12-17'), '/data/tech/2026-12-17.json': jsonRes(day('2026-12-17')) }), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(vm.skipped, [])
})

test('日報頁讀不到日期索引時回報錯誤，不顯示成「還沒有日報」', async () => {
  const vm = await load(mk({}), { view: 'day', daily: 'tech', date: '2026-12-17' })
  assert.ok(vm.err)
})

const withBody = (date) => { const d = day(date, ['1', '2']); d.items[0].body = true; return d }
const itemRt = (id) => ({ view: 'item', daily: 'tech', date: '2026-12-17', id })
const itemMap = (extra = {}) => ({ '/data/tech/2026-12-17.json': jsonRes(withBody('2026-12-17')), '/data/tech/2026-12-17/1.md': jsonRes('## 全文'), ...extra })

test('內頁：有 body 標記的一則會一起讀進全文', async () => {
  const vm = await load(mk(itemMap()), itemRt('1'))
  assert.equal(vm.kind, 'item')
  assert.equal(vm.item.id, '1')
  assert.equal(vm.body, '## 全文')
})

test('內頁：沒有 body 標記就不去讀 md 檔，也不算錯', async () => {
  let fetched = false
  const store = createStore({ storage: memoryStorage(), fetchFn: async (url) => { if (url.endsWith('.md')) fetched = true; return files({ '/data/dailies.json': jsonRes(dailies), ...itemMap() })(url) } })
  const vm = await load(store, itemRt('2'))
  assert.equal(vm.body, null)
  assert.equal(vm.err, null)
  assert.equal(fetched, false)
})

test('內頁：id 不在當天日報裡回找不到，不顯示空白頁', async () => {
  assert.equal((await load(mk(itemMap()), itemRt('99'))).kind, 'notfound')
})

test('內頁：全文讀不到時保留這一則的資料並帶錯誤，頁面還能顯示摘要與原文連結', async () => {
  const vm = await load(mk(itemMap({ '/data/tech/2026-12-17/1.md': { ok: false, status: 404, json: async () => { throw new Error('404') }, text: async () => '' } })), itemRt('1'))
  assert.equal(vm.kind, 'item')
  assert.ok(vm.err)
  assert.equal(vm.item.id, '1')
})

test('內頁：當天日報讀不到時帶錯誤、item 為空，由畫面提示重新整理', async () => {
  const vm = await load(mk({}), itemRt('1'))
  assert.equal(vm.kind, 'item')
  assert.equal(vm.item, null)
  assert.ok(vm.err)
})

test('財經日報（theme finance）進得去日報頁，不會被當成找不到', async () => {
  const fin = { dailies: [{ id: 'finance', name: '財經日報', theme: 'finance', dir: 'finance' }] }
  const s = createStore({ storage: memoryStorage(), fetchFn: files({ '/data/dailies.json': jsonRes(fin), '/data/finance/index.json': idx('2026-12-23'), '/data/finance/2026-12-23.json': jsonRes({ ...day('2026-12-23'), daily: 'finance' }) }) })
  const vm = await load(s, { view: 'day', daily: 'finance', date: null })
  assert.equal(vm.kind, 'day')
  assert.equal(vm.date, '2026-12-23')
})
