import test from 'node:test'
import assert from 'node:assert/strict'
import { bySection, headlines, named, orderOf, pickOf, sectionsOf, shortOf, THEMES } from '../src/text.ts'

test('財經日報有自己的五個分區，技術區的代號在財經日報裡不被當成已知分區', () => {
  assert.deepEqual(Object.keys(sectionsOf('finance')), ['us', 'tw', 'theme', 'macro', 'corp'])
  assert.equal(named(sectionsOf('finance'), 'ai'), 'ai')
  assert.equal(named(sectionsOf('tech'), 'ai'), 'AI 工具與平台更新')
})

test('分區依各日報自己的順序排，未知分區排最後', () => {
  const items = [{ section: 'corp' }, { section: 'zzz' }, { section: 'us' }, { section: 'theme' }]
  assert.deepEqual(bySection(items, 'finance').map((i) => i.section), ['us', 'theme', 'corp', 'zzz'])
  assert.deepEqual(orderOf('tech'), ['ai', 'agent', 'arch', 'sec', 'radar'])
})

test('沒登記的主題退回技術區的表，舊資料不會壞', () => {
  assert.deepEqual(orderOf(undefined), orderOf('tech'))
  assert.equal(named(shortOf('finance'), 'macro'), '總經')
})

test('未登記的主題（包含 constructor 這種原型鏈名稱）退回技術區，不會丟例外', () => {
  assert.deepEqual(orderOf('fin'), orderOf('tech'))
  assert.deepEqual(orderOf('constructor'), orderOf('tech'))
  assert.deepEqual(orderOf('__proto__'), orderOf('tech'))
})

test('主題清單只有一份，載入器與分區表都從這裡取', () => {
  assert.deepEqual(THEMES, ['tech', 'finance'])
})

const item = (id: string, section: string) => ({ id, section })
const finance20 = ['us', 'us', 'us', 'us', 'us', 'tw', 'tw', 'tw', 'tw', 'tw', 'theme', 'theme', 'theme', 'theme', 'macro', 'macro', 'macro', 'corp', 'corp', 'corp'].map((s, i) => item(String(i), s))

test('入口頁只列 6 則時每個分區都露得到臉，不會全是美股和台股', () => {
  const { shown, rest } = headlines(finance20, '0', 6, 'finance')
  assert.deepEqual(shown.map((i) => i.id), ['1', '2', '5', '10', '14', '17'])
  assert.equal(rest, 13)
})

test('今日一篇已經放大顯示，不在清單裡重複出現', () => {
  const { shown } = headlines(finance20, '0', 20, 'finance')
  assert.equal(shown.length, 19)
  assert.ok(!shown.some((i) => i.id === '0'))
})

test('當天只有今日一篇時，清單是空的，也不會說還有別則', () => {
  assert.deepEqual(headlines([item('a', 'ai')], 'a', 6, 'tech'), { shown: [], rest: 0 })
})

test('沒有今日一篇時一則都不漏，未知分區也列得出來', () => {
  const { shown, rest } = headlines([item('x', 'zzz'), item('a', 'ai')], undefined, 6, 'tech')
  assert.deepEqual(shown.map((i) => i.id), ['a', 'x'])
  assert.equal(rest, 0)
})

test('入口頁的橫幅與導覽預告用同一則今日一篇，缺 pick 時都退回分區排最前的一則', () => {
  const items = [item('b', 'sec'), item('a', 'ai')]
  assert.equal(pickOf(items, 'b', 'tech')?.id, 'b')
  assert.equal(pickOf(items, undefined, 'tech')?.id, 'a')
  assert.equal(pickOf([], undefined, 'tech'), undefined)
})
