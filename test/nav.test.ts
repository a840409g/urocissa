import test from 'node:test'
import assert from 'node:assert/strict'
import { peekOf, trackDir } from '../src/data/nav.ts'

test('手指微動不會讓預告來回跳：反向滿 24px 才換方向', () => {
  const down = { dir: 1, anchor: 500 } as const
  assert.equal(trackDir(down, 477, 2000).dir, 1)
  assert.equal(trackDir(down, 476, 2000).dir, -1)
  const up = { dir: -1, anchor: 500 } as const
  assert.equal(trackDir(up, 523, 2000).dir, -1)
  assert.equal(trackDir(up, 524, 2000).dir, 1)
})

test('反向距離從最遠處算起，不是從一開始的位置算', () => {
  const far = trackDir({ dir: 1, anchor: 500 }, 900, 2000)
  assert.equal(trackDir(far, 880, 2000).dir, 1)
  assert.equal(trackDir(far, 870, 2000).dir, -1)
})

test('慢慢反向滑也會累積到換方向', () => {
  let s: ReturnType<typeof trackDir> = { dir: 1, anchor: 500 }
  for (const y of [490, 480, 470]) s = trackDir(s, y, 2000)
  assert.equal(s.dir, -1)
})

test('iOS 捲到底回彈的超界值不會被當成往上滑', () => {
  const bounced = trackDir({ dir: 1, anchor: 1990 }, 2060, 2000)
  assert.equal(trackDir(bounced, 2000, 2000).dir, 1)
})

test('回到最上面就恢復往下，因為上面沒有東西了', () => {
  assert.equal(trackDir({ dir: -1, anchor: 10 }, 0, 2000).dir, 1)
  assert.equal(trackDir({ dir: -1, anchor: 10 }, -40, 2000).dir, 1)
  assert.equal(trackDir(trackDir({ dir: -1, anchor: 900 }, 0, 2000), 100, 2000).dir, 1)
})

test('往下預告下一份，往上預告上一份', () => {
  assert.deepEqual(peekOf(1, 3, 1), { to: 2, label: '下一份', back: false })
  assert.deepEqual(peekOf(1, 3, -1), { to: 0, label: '上一份', back: true })
})

test('第一份沒有上一份，往上滑仍預告下一份', () => {
  assert.deepEqual(peekOf(0, 2, 1), { to: 1, label: '下一份', back: false })
  assert.deepEqual(peekOf(0, 2, -1), { to: 1, label: '下一份', back: false })
})

test('最後一份往下滑是回到第一份，往上滑是上一份', () => {
  assert.deepEqual(peekOf(1, 2, 1), { to: 0, label: '回到', back: true })
  assert.deepEqual(peekOf(1, 2, -1), { to: 0, label: '上一份', back: true })
})
