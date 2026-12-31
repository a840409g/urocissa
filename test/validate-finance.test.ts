import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { validateData } from '../scripts/lib/validate.ts'

const IDS = ['dji', 'spx', 'ndx', 'sox', 'tsm_adr', 'txf_night']
const market = () => ({
  us: IDS.map((id, k) => ({ id, value: 1000 + k, chg_pct: 0.5 })),
  tw: { taiex: { value: 23100.2, chg_pct: 0.8 }, turnover: 3850, inst: { foreign: -52.3, trust: 8.1, dealer: 3.4 }, strong: ['電子'], weak: ['生技'] },
})
const item = (id: string, extra: Record<string, unknown> = {}) => ({ id, section: 'theme', title: 't' + id, summary: 's', risk: 'r', url: 'https://x.example/' + id, source: 'x.example', ...extra })

function fixture(day: Record<string, unknown> = {}, opts: { md?: Record<string, string> } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'fin-'))
  mkdirSync(join(root, 'finance/2026-12-23'), { recursive: true })
  writeFileSync(join(root, 'dailies.json'), JSON.stringify({ dailies: [{ id: 'finance', name: '財經日報', theme: 'finance' }] }))
  const base = { daily: 'finance', date: '2026-12-23', pick: '1', market: market(), items: [item('1', { body: true }), item('2')] }
  const merged = { ...base, ...day }
  const n = (merged.items as unknown[]).length
  writeFileSync(join(root, 'finance/index.json'), JSON.stringify({ dates: [{ date: '2026-12-23', count: n }] }))
  writeFileSync(join(root, 'finance/2026-12-23.json'), JSON.stringify(merged))
  for (const [id, text] of Object.entries(opts.md ?? { '1': '## 重點\n\n- 一' })) writeFileSync(join(root, 'finance/2026-12-23', `${id}.md`), text)
  return root
}
const run = (root: string) => validateData(root, 'schema')
const mentions = (errs: string[], word: string) => errs.some((e) => e.includes(word))

test('合格的財經日報沒有任何錯誤', () => {
  assert.deepEqual(run(fixture()), [])
})

test('行情數字抓不到時可以填 null，一個缺漏不該擋住整天日報', () => {
  const m = market()
  m.us[4] = { id: 'tsm_adr', value: null as any, chg_pct: null as any }
  m.tw.taiex = { value: null as any, chg_pct: null as any }
  m.tw.inst.foreign = null as any
  assert.deepEqual(run(fixture({ market: m })), [])
})

test('缺 market 區塊就擋下，行情帶不會顯示空白', () => {
  const day: any = { market: undefined }
  assert.ok(mentions(run(fixture(day)), 'market'))
})

test('美股指數少一項或順序不同都擋下，行情帶格子才不會錯位', () => {
  const short = market(); short.us.pop()
  assert.ok(run(fixture({ market: short })).length > 0)
  const swapped = market(); [swapped.us[0], swapped.us[1]] = [swapped.us[1], swapped.us[0]]
  assert.ok(run(fixture({ market: swapped })).length > 0)
})

test('漲跌幅寫成字串就擋下，避免 "0.5%" 這種顯示不出符號的值', () => {
  const m = market(); m.us[0].chg_pct = '0.5%' as any
  assert.ok(run(fixture({ market: m })).length > 0)
})

test('三大法人缺一項就擋下', () => {
  const m = market(); delete (m.tw.inst as any).dealer
  assert.ok(mentions(run(fixture({ market: m })), 'dealer'))
})

test('每日超過 20 則就擋下', () => {
  const items = Array.from({ length: 21 }, (_, k) => item(String(k + 1), k === 0 ? { body: true } : {}))
  assert.ok(run(fixture({ items })).length > 0)
})

test('每則都要有 risk，否則頁面會少了風險那一行', () => {
  const bad: any = item('2'); delete bad.risk
  assert.ok(mentions(run(fixture({ items: [item('1', { body: true }), bad] })), 'risk'))
})

test('分區只收財經的五個代號，技術區的 ai 會被擋下', () => {
  assert.ok(run(fixture({ items: [item('1', { body: true }), item('2', { section: 'ai' })] })).length > 0)
  for (const section of ['us', 'tw', 'theme', 'macro', 'corp']) assert.deepEqual(run(fixture({ items: [item('1', { body: true, section }), item('2')] })), [], section)
})

test('沒有 pick 就擋下，今日一篇是財經日報的固定欄位', () => {
  assert.ok(mentions(run(fixture({ pick: undefined })), 'pick'))
})

test('pick 那則沒有全文就擋下', () => {
  assert.ok(run(fixture({ items: [item('1'), item('2')] })).length > 0)
  assert.ok(mentions(run(fixture({}, { md: {} })), '不存在'))
})

test('非 pick 的文章也能有全文，不再只有今日一篇讀得到', () => {
  const root = fixture({ items: [item('1', { body: true }), item('2', { body: true })] }, { md: { '1': '## a', '2': '## b' } })
  assert.deepEqual(run(root), [])
})

const point = (k: number, extra: Record<string, unknown> = {}) => ({ label: '重點' + k, text: '內容' + k, ...extra })
const points = () => [point(1), point(2), point(3)]
const withPoints = (extra: Record<string, unknown> = {}) => {
  const { summary: _, ...rest } = item('2', { body: true, points: points(), ...extra })
  return rest
}
const mds = { '1': '## a', '2': '## b' }

test('寫了三點重點就不必再寫段落，並可和舊格式放在同一天', () => {
  assert.deepEqual(run(fixture({ items: [item('1', { body: true }), withPoints()] }, { md: mds })), [])
})

test('重點和段落都寫也能通過，頻道多寫一段不會讓整天上不了線', () => {
  assert.deepEqual(run(fixture({ items: [item('1', { body: true }), withPoints({ summary: 's' })] }, { md: mds })), [])
})

test('有三點重點卻沒有全文就擋下，讀者才不會只看到三點又點不進去', () => {
  const { body: _, ...noBody } = withPoints()
  assert.ok(mentions(run(fixture({ items: [item('1', { body: true }), noBody] })), '2 有 points'))
})

test('重點一定是三點，多寫少寫都擋下', () => {
  for (const list of [points().slice(1), [...points(), point(4)]]) assert.ok(mentions(run(fixture({ items: [item('1', { body: true }), withPoints({ points: list })] }, { md: mds })), 'points'), String(list.length))
})

test('每點 80 字以內、小標 8 字以內且不含冒號，手機上才不會又變成一大塊', () => {
  const errs = (p: Record<string, unknown>) => run(fixture({ items: [item('1', { body: true }), withPoints({ points: [point(1, p), point(2), point(3)] })] }, { md: mds }))
  assert.deepEqual(errs({ text: '字'.repeat(80), label: '八'.repeat(8) }), [])
  for (const p of [{ text: '字'.repeat(81) }, { label: '九'.repeat(9) }, { text: '  ' }, { text: undefined }, { label: '事件：' }, { label: '事件:' }, { label: ' ' }, { label: undefined }, { note: '多的欄位' }]) assert.ok(errs(p).length > 0, JSON.stringify(p))
})

test('段落和重點都沒寫就擋下，卡片才不會只剩標題', () => {
  const { points: _, ...bare } = withPoints()
  assert.ok(mentions(run(fixture({ items: [item('1', { body: true }), bare] }, { md: mds })), 'summary'))
})

test('交接說明裡的範例檔本身要合格，頻道照抄不會被擋下', async () => {
  const { readFileSync } = await import('node:fs')
  const { default: Ajv } = await import('ajv')
  const md = readFileSync('schema/finance-README.md', 'utf8')
  const example = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(md)![1])
  const check = new Ajv({ allErrors: true }).compile(JSON.parse(readFileSync('schema/finance.schema.json', 'utf8')))
  assert.ok(check(example), JSON.stringify(check.errors))
  assert.equal(example.items.find((i: { id: string }) => i.id === example.pick).body, true)
})

test('pick 那則沒標 body 也沒有 md 時，錯誤要點名 pick，不能只靠 md 缺檔的訊息', () => {
  assert.ok(mentions(run(fixture({ items: [item('1'), item('2')] }, { md: {} })), '要有 "body"'))
})

test('每日剛好 20 則通過，21 則才擋下，上限沒有少算一則', () => {
  const items = Array.from({ length: 20 }, (_, k) => item(String(k + 1), k === 0 ? { body: true } : {}))
  assert.deepEqual(run(fixture({ items })), [])
})

test('強弱類股各最多 10 個，頻道一天多列幾個類股不會整份被擋', () => {
  const m = market(); m.tw.strong = Array.from({ length: 10 }, (_, k) => '類股' + k)
  assert.deepEqual(run(fixture({ market: m })), [])
  m.tw.strong.push('多一個')
  assert.ok(run(fixture({ market: m })).length > 0)
})

test('schema 的分區代號與網站的財經分區一致，改一邊忘了另一邊會在這裡紅', async () => {
  const { readFileSync } = await import('node:fs')
  const { sectionsOf } = await import('../src/text.ts')
  const schema = JSON.parse(readFileSync('schema/finance.schema.json', 'utf8'))
  assert.deepEqual(schema.definitions.item.properties.section.enum, Object.keys(sectionsOf('finance')))
})
