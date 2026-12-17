import test from 'node:test'
import assert from 'node:assert/strict'
import { esc, safeUrl } from '../assets/html.js'

test('esc 跳脫五個危險字元，排程寫進來的標題不能變成標籤或跳出屬性', () => {
  assert.equal(esc('<img src=x onerror="a()">&\'"'), '&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;&quot;')
})

test('esc 對 null 與 undefined 輸出空字串，不印出字面的 undefined', () => {
  assert.equal(esc(null), '')
  assert.equal(esc(undefined), '')
  assert.equal(esc(0), '0')
})

test('safeUrl 只放行 https，其他協定一律換成 #，連結不能執行指令碼', () => {
  assert.equal(safeUrl('https://x.example/a?b=1'), 'https://x.example/a?b=1')
  assert.equal(safeUrl('HTTPS://x.example'), 'HTTPS://x.example')
  for (const u of ['javascript:alert(1)', 'http://x.example', 'data:text/html,x', ' https://x.example', '//x.example', '', null, undefined, 5]) {
    assert.equal(safeUrl(u), '#', String(u))
  }
})
