import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { reindex } from './lib/validate.ts'

const dir = process.argv[2]
if (!dir || !/^[a-z][a-z0-9-]*$/.test(dir)) { console.error('用法：npm run reindex -- <日報資料夾>，例如 tech'); process.exit(2) }
const root = join('public/data', dir)
const dates = reindex(root)
const file = join(root, 'index.json')
const before = (() => { try { return readFileSync(file, 'utf8') } catch { return '' } })()
const after = JSON.stringify({ dates }, null, 2) + '\n'
if (before !== after) writeFileSync(file, after)
console.log(`${dir}/index.json：${dates.length} 天，${before === after ? '沒有變動' : '已更新'}`)
