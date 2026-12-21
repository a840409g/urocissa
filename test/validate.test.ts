import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { reindex, validateData } from '../scripts/lib/validate.ts'
import { SECTION_ORDER } from '../src/text.ts'

const item = (id: string, extra: Record<string, unknown> = {}) => ({ id, section: 'ai', title: 't' + id, summary: 's', url: 'https://x.example/' + id, source: 'x.example', body: true, ...extra })

function fixture(opts: { items?: any[]; count?: number; pick?: string; extraFiles?: Record<string, string>; skipDayFile?: boolean; index?: any } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'val-'))
  mkdirSync(join(root, 'tech'))
  writeFileSync(join(root, 'dailies.json'), JSON.stringify({ dailies: [{ id: 'tech', name: '技術日報', theme: 'tech' }] }))
  const items = opts.items ?? [item('1')]
  writeFileSync(join(root, 'tech/index.json'), JSON.stringify(opts.index ?? { dates: [{ date: '2026-12-17', count: opts.count ?? items.length }] }))
  if (!opts.skipDayFile) writeFileSync(join(root, 'tech/2026-12-17.json'), JSON.stringify({ daily: 'tech', date: '2026-12-17', ...(opts.pick ? { pick: opts.pick } : {}), items }))
  mkdirSync(join(root, 'tech/2026-12-17'))
  for (const it of items) if (it.body === true && it.id) writeFileSync(join(root, 'tech/2026-12-17', `${it.id}.md`), '## 重點\n\n- 一')
  for (const [rel, text] of Object.entries(opts.extraFiles ?? {})) {
    mkdirSync(join(root, 'tech', rel, '..'), { recursive: true })
    writeFileSync(join(root, 'tech', rel), text)
  }
  return root
}
const run = (root: string) => validateData(root, 'schema')

test('合格的日報、index 與全文檔沒有任何錯誤', () => {
  const root = fixture({ items: [item('1'), item('2')], pick: '1' })
  assert.deepEqual(run(root), [])
})

test('每則缺必填欄位就擋下，壞檔不會讓網站顯示空白卡片', () => {
  const bad = { id: '1', section: 'ai', title: 't' }
  assert.ok(run(fixture({ items: [bad] })).some((e) => e.includes('summary')))
})

test('section 不在清單內就擋下，避免日報頁出現沒有名稱的分區', () => {
  assert.ok(run(fixture({ items: [item('1', { section: 'nope' })] })).length > 0)
})

test('原文網址只收 https，http 與 javascript 都擋下', () => {
  for (const url of ['http://x.example', 'javascript:alert(1)', 'ftp://x']) assert.ok(run(fixture({ items: [item('1', { url })] })).length > 0, url)
})

test('多出的欄位也擋下，欄位名打錯（例如 bodies）才不會悄悄失效', () => {
  assert.ok(run(fixture({ items: [item('1', { bodies: true })] })).some((e) => e.includes('bodies')))
})

test('id 重複、pick 指向不存在的 id 都擋下', () => {
  assert.ok(run(fixture({ items: [item('1'), item('1')] })).some((e) => e.includes('重複')))
  assert.ok(run(fixture({ pick: '9' })).some((e) => e.includes('pick')))
})

test('index 的 count 與檔內則數不同就擋下，網站會顯示錯的數量', () => {
  assert.ok(run(fixture({ count: 5 })).some((e) => e.includes('count')))
})

test('index 列了但日報檔不存在、或檔案存在但沒列，兩種都擋下', () => {
  assert.ok(run(fixture({ skipDayFile: true })).some((e) => e.includes('不存在')))
  const root = fixture({ index: { dates: [] } })
  assert.ok(run(root).some((e) => e.includes('沒列在 index.json')))
})

test('沒寫 body 的文章擋下，網站才不會出現沒有「讀全文」的卡片', () => {
  const noBody = { id: '1', section: 'ai', title: 't', summary: 's', url: 'https://x.example/1', source: 'x.example' }
  assert.ok(run(fixture({ items: [noBody] })).some((e) => e.includes('body')))
})

test('標了 body 但沒有 md 檔、或有 md 檔卻沒標 body，兩種都擋下', () => {
  const root = fixture()
  rmSync(join(root, 'tech/2026-12-17/1.md'))
  assert.ok(run(root).some((e) => e.includes('不存在')))
  assert.ok(run(fixture({ extraFiles: { '2026-12-17/9.md': '## x' } })).some((e) => e.includes('沒有對應的 body')))
})

test('全文檔是空的或開頭是 HTML 時擋下', () => {
  assert.ok(run(fixture({ items: [item('1', { body: true })], extraFiles: { '2026-12-17/1.md': '  \n' } })).some((e) => e.includes('空')))
  assert.ok(run(fixture({ items: [item('1', { body: true })], extraFiles: { '2026-12-17/1.md': '<!doctype html>' } })).some((e) => e.includes('HTML')))
})

test('reindex 依日報檔算出新到舊的日期與則數，頻道不必手算 count', () => {
  const root = fixture({ items: [item('1'), item('2')] })
  writeFileSync(join(root, 'tech/2026-12-18.json'), JSON.stringify({ daily: 'tech', date: '2026-12-18', items: [item('1')] }))
  assert.deepEqual(reindex(join(root, 'tech')), [{ date: '2026-12-18', count: 1 }, { date: '2026-12-17', count: 2 }])
})

test('schema 的分區清單與網站的分區一致，改一邊忘了另一邊會在這裡紅', () => {
  const schema = JSON.parse(readFileSync('schema/tech.schema.json', 'utf8'))
  assert.deepEqual(schema.definitions.item.properties.section.enum, SECTION_ORDER)
})

test('repo 裡現有的資料都通過檢查', () => {
  assert.deepEqual(validateData('public/data', 'schema'), [])
})

