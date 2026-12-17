import test from 'node:test'
import assert from 'node:assert/strict'
import { isDate, isName } from '../src/data/rules.ts'

test('isDate 擋掉月份與日期超出範圍，索引與網址用同一套才不會一邊收一邊拒', () => {
  assert.equal(isDate('2026-12-17'), true)
  for (const v of ['2026-13-01', '2026-00-10', '2026-12-32', '2026-12-00', '2026-1-1', '20261217', '', null, undefined, 20261217]) {
    assert.equal(isDate(v), false, String(v))
  }
})

test('isName 只收小寫英數與連字號，且不把 undefined 當成字串 "undefined"', () => {
  for (const v of ['tech', 'ai-news', 'a1']) assert.equal(isName(v), true, v)
  for (const v of ['/evil.com', '../x', 'Up', '1a', '-a', 'a b', '', undefined, null, 5]) assert.equal(isName(v), false, String(v))
})
