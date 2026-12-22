import test from 'node:test'
import assert from 'node:assert/strict'
import { bySection, named, orderOf, sectionsOf, shortOf } from '../src/text.ts'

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
