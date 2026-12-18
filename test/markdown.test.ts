import test from 'node:test'
import assert from 'node:assert/strict'
import { inline, parseMarkdown } from '../src/data/markdown.ts'

test('標題、條列、引言、段落各自成區塊，頁面才有層次', () => {
  const b = parseMarkdown('## 標題\n\n- 一\n- 二\n\n> 引言\n\n內文')
  assert.deepEqual(b.map((x) => x.t), ['h', 'ul', 'quote', 'p'])
  assert.equal((b[1] as any).items.length, 2)
})

test('一個井字號也當作 h2，不讓整份內文因寫錯層級而消失', () => {
  assert.deepEqual(parseMarkdown('# 大標')[0], { t: 'h', level: 2, inl: [{ t: 'text', v: '大標' }] })
  assert.equal((parseMarkdown('### 小標')[0] as any).level, 3)
})

test('表格要有分隔列才算表格，欄數照表頭與資料列', () => {
  const t = parseMarkdown('| 甲 | 乙 |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |')[0] as any
  assert.equal(t.t, 'table')
  assert.equal(t.head.length, 2)
  assert.equal(t.rows.length, 2)
  assert.equal(t.rows[1][1][0].v, '4')
})

test('沒有分隔列的直線字元當一般段落，不產生壞表格', () => {
  assert.equal(parseMarkdown('| 只有一行 |')[0]!.t, 'p')
})

test('行內粗體、程式碼、連結被拆開；其餘文字保持原樣', () => {
  assert.deepEqual(inline('a **b** `c` [d](https://x.example) e'), [
    { t: 'text', v: 'a ' }, { t: 'b', v: 'b' }, { t: 'text', v: ' ' }, { t: 'code', v: 'c' }, { t: 'text', v: ' ' },
    { t: 'a', v: 'd', href: 'https://x.example' }, { t: 'text', v: ' e' },
  ])
})

test('HTML 標籤只會被當成文字，不會被解析成節點', () => {
  const b = parseMarkdown('<img src=x onerror=alert(1)>')[0] as any
  assert.equal(b.t, 'p')
  assert.deepEqual(b.inl, [{ t: 'text', v: '<img src=x onerror=alert(1)>' }])
})

test('連結的網址原樣保留，放不放行由渲染時的 safeUrl 決定', () => {
  assert.equal((inline('[x](javascript:void)')[0] as any).href, 'javascript:void')
})

test('連續兩行同一段落合併成一段，遇到條列就換區塊', () => {
  const b = parseMarkdown('第一行\n第二行\n- 條列')
  assert.deepEqual(b.map((x) => x.t), ['p', 'ul'])
})
