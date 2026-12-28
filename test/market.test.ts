import test from 'node:test'
import assert from 'node:assert/strict'
import { barOf, chgView, fmtNum, instRows, maxAbs, netView, US_NAMES, usDp, usName } from '../src/data/market.ts'

test('漲跌幅帶 ▲▼ 與方向，不只靠顏色；漲為 up、跌為 dn（台股慣例由樣式決定顏色）', () => {
  assert.deepEqual(chgView(0.41), { text: '▲ 0.41%', tone: 'up' })
  assert.deepEqual(chgView(-0.32), { text: '▼ 0.32%', tone: 'dn' })
  assert.deepEqual(chgView(0), { text: '－ 0.00%', tone: 'flat' })
})

test('抓不到的數字顯示「–」且不上色，不會出現 NaN 或空白格', () => {
  for (const bad of [null, undefined, NaN, Infinity, '0.5%', {}]) {
    assert.deepEqual(chgView(bad), { text: '–', tone: 'flat' }, String(bad))
    assert.deepEqual(netView(bad), { text: '–', tone: 'flat' }, String(bad))
    assert.equal(fmtNum(bad, 2), '–', String(bad))
  }
})

test('數字加千分位並固定小數位數', () => {
  assert.equal(fmtNum(43210.5, 2), '43,210.50')
  assert.equal(fmtNum(23140, 0), '23,140')
  assert.equal(fmtNum(0, 2), '0.00')
})

test('買賣超買為正帶 ▲ 與正負號，賣為負帶 ▼', () => {
  assert.deepEqual(netView(8.1), { text: '▲ +8.1', tone: 'up' })
  assert.deepEqual(netView(-52.3), { text: '▼ −52.3', tone: 'dn' })
  assert.deepEqual(netView(0), { text: '－ 0.0', tone: 'flat' })
})

test('條形圖以中線為零，買超往右、賣超往左，最大值剛好到邊', () => {
  assert.deepEqual(barOf(-52.3, 52.3), { left: '0%', width: '50%' })
  assert.deepEqual(barOf(26.15, 52.3), { left: '50%', width: '25%' })
  assert.deepEqual(barOf(null, 52.3), { left: '50%', width: '0%' })
  assert.deepEqual(barOf(5, 0), { left: '50%', width: '0%' })
})

test('最大絕對值略過 null，全是 null 時回 0', () => {
  assert.equal(maxAbs([-52.3, 8.1, null]), 52.3)
  assert.equal(maxAbs([null, null]), 0)
})

test('六個美股指數的顯示名稱與 schema 的固定 id 一一對應', () => {
  assert.deepEqual(Object.keys(US_NAMES), ['dji', 'spx', 'ndx', 'sox', 'tsm_adr', 'txf_night'])
})

test('顯示名稱表涵蓋 schema 固定的六個 id，schema 改了而名稱表沒改會在這裡紅', async () => {
  const { readFileSync } = await import('node:fs')
  const schema = JSON.parse(readFileSync('schema/finance.schema.json', 'utf8'))
  const ids = schema.properties.market.properties.us.items.map((i: { properties: { id: { const: string } } }) => i.properties.id.const)
  assert.deepEqual(Object.keys(US_NAMES), ids)
})

test('未知指數 id 直接顯示 id，原型鏈名稱不會拿到函式', () => {
  assert.equal(usName('dji'), '道瓊')
  assert.equal(usName('constructor'), 'constructor')
  assert.equal(usDp('txf_night'), 0)
  assert.equal(usDp('dji'), 2)
})

test('三大法人用同一把尺比長短，缺值不影響別人', () => {
  const rows = instRows({ foreign: -50, trust: null, dealer: 25 })
  assert.deepEqual(rows.map((r) => r.name), ['外資', '投信', '自營商'])
  assert.deepEqual(rows.map((r) => r.bar.width), ['50%', '0%', '25%'])
  assert.equal(rows[1]!.view.text, '–')
})
