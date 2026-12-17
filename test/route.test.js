import test from 'node:test'
import assert from 'node:assert/strict'
import { parseRoute, pathOf } from '../assets/route.js'

test('入口與各頁路徑能解析，重整直接貼網址才開得到同一頁', () => {
  assert.deepEqual(parseRoute('/'), { view: 'entry' })
  assert.deepEqual(parseRoute('/tech'), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(parseRoute('/tech/2026-12-17'), { view: 'day', daily: 'tech', date: '2026-12-17' })
  assert.deepEqual(parseRoute('/tech/bookmarks'), { view: 'bm', daily: 'tech' })
})

test('結尾斜線不影響結果，避免 Pages 補斜線後掉到 404', () => {
  assert.deepEqual(parseRoute('/tech/'), { view: 'day', daily: 'tech', date: null })
  assert.deepEqual(parseRoute('/tech/2026-12-17/'), { view: 'day', daily: 'tech', date: '2026-12-17' })
})

test('不合法的路徑回 notfound，不去猜使用者要哪頁', () => {
  for (const p of ['/tech/2026-13-01', '/tech/abc', '/Tech', '/tech/2026-12-17/x', '/../etc', '//x']) {
    assert.equal(parseRoute(p).view, 'notfound', p)
  }
})

test('pathOf 與 parseRoute 互為反函式', () => {
  for (const r of [{ view: 'entry' }, { view: 'day', daily: 'tech', date: null }, { view: 'day', daily: 'tech', date: '2026-12-17' }, { view: 'bm', daily: 'tech' }]) {
    assert.deepEqual(parseRoute(pathOf(r)), r)
  }
})
