import test from 'node:test'
import assert from 'node:assert/strict'
import { safeUrl } from '../src/data/safe-url.ts'

test('safeUrl 只放行 https，其他協定一律換成 #，連結不能執行指令碼', () => {
  assert.equal(safeUrl('https://x.example/a?b=1'), 'https://x.example/a?b=1')
  assert.equal(safeUrl('HTTPS://x.example'), 'HTTPS://x.example')
  for (const u of ['javascript:alert(1)', 'http://x.example', 'data:text/html,x', ' https://x.example', '//x.example', '', null, undefined, 5]) {
    assert.equal(safeUrl(u), '#', String(u))
  }
})
