import test from 'node:test'
import assert from 'node:assert/strict'
import { parseRoute, pathOf } from '../src/route.ts'

test('入口與各頁路徑能解析，重整直接貼網址才開得到同一頁', () => {
  assert.deepEqual(parseRoute('/'), { view: 'entry' })
  assert.deepEqual(parseRoute('/tech'), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(parseRoute('/tech/2026-12-17'), { view: 'day', daily: 'tech', date: '2026-12-17' })
  assert.deepEqual(parseRoute('/tech/bookmarks'), { view: 'bm', daily: 'tech' })
})

test('內頁網址帶日期與 id，id 只收安全字元避免拼出別的檔案路徑', () => {
  assert.deepEqual(parseRoute('/tech/2026-12-17/3'), { view: 'item', daily: 'tech', date: '2026-12-17', id: '3' })
  assert.deepEqual(parseRoute('/tech/2026-12-17/a_b-9/'), { view: 'item', daily: 'tech', date: '2026-12-17', id: 'a_b-9' })
})

test('結尾斜線不影響結果，避免 Pages 補斜線後掉到 404', () => {
  assert.deepEqual(parseRoute('/tech/'), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(parseRoute('/tech/2026-12-17/'), { view: 'day', daily: 'tech', date: '2026-12-17' })
})

test('不合法的路徑回 notfound，不去猜使用者要哪頁', () => {
  for (const p of ['/tech/2026-13-01', '/tech/abc', '/Tech', '/tech/2026-12-17/a/b', '/tech/bookmarks/1', '/tech/2026-12-17/a.b', '/../etc', '//x']) {
    assert.equal(parseRoute(p).view, 'notfound', p)
  }
})

test('pathOf 與 parseRoute 互為反函式', () => {
  for (const r of [{ view: 'entry' }, { view: 'day', daily: 'tech', date: null }, { view: 'day', daily: 'tech', date: '2026-12-17' }, { view: 'bm', daily: 'tech' }, { view: 'item', daily: 'tech', date: '2026-12-17', id: '3' }]) {
    assert.deepEqual(parseRoute(pathOf(r)), r)
  }
})
