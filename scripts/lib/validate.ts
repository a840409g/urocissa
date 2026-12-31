import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import Ajv from 'ajv'

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const MAX_BODY = 40_000

const readJson = (file: string): { ok: true; v: any } | { ok: false; err: string } => {
  try { return { ok: true, v: JSON.parse(readFileSync(file, 'utf8')) } } catch (e) { return { ok: false, err: `${file}：${(e as Error).message}` } }
}

export function validateData(dataDir: string, schemaDir: string): string[] {
  const errors: string[] = []
  const ajv = new Ajv({ allErrors: true })
  const reg = readJson(join(dataDir, 'dailies.json'))
  if (!reg.ok) return [reg.err]
  if (!Array.isArray(reg.v?.dailies)) return ['dailies.json 要有 dailies 陣列']

  const seenDirs = new Set<string>()
  for (const d of reg.v.dailies) {
    const dir: string = d.dir ?? d.id
    if (seenDirs.has(dir)) { errors.push(`dailies.json：資料夾 ${dir} 重複`); continue }
    seenDirs.add(dir)
    const schemaFile = join(schemaDir, `${d.theme}.schema.json`)
    if (!existsSync(schemaFile)) { errors.push(`${d.id}：沒有 ${schemaFile}，不知道怎麼驗它的日報檔`); continue }
    const check = ajv.compile(JSON.parse(readFileSync(schemaFile, 'utf8')))
    errors.push(...validateDaily(join(dataDir, dir), dir, d.theme, check))
  }
  return errors
}

function validateDaily(root: string, dir: string, theme: string, check: ReturnType<Ajv['compile']>): string[] {
  const errors: string[] = []
  const idx = readJson(join(root, 'index.json'))
  if (!idx.ok) return [idx.err]
  if (!Array.isArray(idx.v?.dates)) return [`${dir}/index.json 要有 dates 陣列`]

  const listed = new Map<string, number>()
  for (const e of idx.v.dates) {
    if (!DATE.test(e?.date)) errors.push(`${dir}/index.json：日期 ${JSON.stringify(e?.date)} 不合法`)
    else if (listed.has(e.date)) errors.push(`${dir}/index.json：${e.date} 重複`)
    else listed.set(e.date, e.count)
  }
  const files = readdirSync(root).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 10))
  for (const date of files) if (!listed.has(date)) errors.push(`${dir}/${date}.json 沒列在 index.json，網站看不到它（跑 npm run reindex）`)

  for (const [date, count] of listed) {
    const file = join(root, `${date}.json`)
    if (!existsSync(file)) { errors.push(`${dir}/index.json 列了 ${date}，但 ${dir}/${date}.json 不存在`); continue }
    const day = readJson(file)
    if (!day.ok) { errors.push(day.err); continue }
    if (!check(day.v)) {
      for (const e of check.errors ?? []) errors.push(`${dir}/${date}.json ${e.instancePath || '/'} ${e.message}${e.params && 'additionalProperty' in e.params ? `：${e.params.additionalProperty}` : ''}`)
      continue
    }
    if (day.v.date !== date) errors.push(`${dir}/${date}.json：檔內 date 是 ${day.v.date}，與檔名不同`)
    if (count !== day.v.items.length) errors.push(`${dir}/index.json：${date} 的 count 是 ${count}，檔內有 ${day.v.items.length} 則（跑 npm run reindex）`)
    errors.push(...validateItems(root, dir, date, day.v, theme))
  }
  return errors
}

function validateItems(root: string, dir: string, date: string, day: { items: { id: string; body?: true; points?: unknown[] }[]; pick?: string }, theme: string): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const it of day.items) {
    if (ids.has(it.id)) errors.push(`${dir}/${date}.json：id ${it.id} 重複`)
    ids.add(it.id)
  }
  if (day.pick !== undefined && !ids.has(day.pick)) errors.push(`${dir}/${date}.json：pick 是 ${day.pick}，但沒有這個 id`)

  if (theme === 'finance') {
    const pickItem = day.items.find((i) => i.id === day.pick)
    if (pickItem && !pickItem.body) errors.push(`${dir}/${date}.json：pick ${day.pick} 要有 "body": true 與全文 .md`)
    for (const it of day.items) if (it.points && !it.body) errors.push(`${dir}/${date}.json：${it.id} 有 points，要有 "body": true 與全文 .md`)
  }

  const bodyDir = join(root, date)
  const mds = existsSync(bodyDir) ? readdirSync(bodyDir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : []
  for (const it of day.items) {
    if (!it.body) continue
    const file = join(bodyDir, `${it.id}.md`)
    if (!existsSync(file)) { errors.push(`${dir}/${date}.json：${it.id} 標了 body，但 ${dir}/${date}/${it.id}.md 不存在`); continue }
    const text = readFileSync(file, 'utf8')
    if (!text.trim()) errors.push(`${dir}/${date}/${it.id}.md 是空的`)
    if (/^\s*</.test(text)) errors.push(`${dir}/${date}/${it.id}.md 開頭是 HTML 標籤，應該是 Markdown`)
    if (statSync(file).size > MAX_BODY) errors.push(`${dir}/${date}/${it.id}.md 超過 ${MAX_BODY} 位元組`)
  }
  const withBody = new Set(day.items.filter((i) => i.body).map((i) => i.id))
  for (const id of mds) if (!withBody.has(id)) errors.push(`${dir}/${date}/${id}.md 沒有對應的 body 標記，網站不會連到它`)
  return errors
}

export function reindex(root: string): { date: string; count: number }[] {
  const dates = readdirSync(root).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 10)).sort().reverse()
  return dates.map((date) => ({ date, count: JSON.parse(readFileSync(join(root, `${date}.json`), 'utf8')).items.length }))
}
