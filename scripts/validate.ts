import { validateData } from './lib/validate.ts'

const errors = validateData('public/data', 'schema')
if (errors.length) {
  console.error(`資料檢查失敗，${errors.length} 項：`)
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}
console.log('資料檢查通過')
