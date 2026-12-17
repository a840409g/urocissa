import http from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 8790
const DEBUG = 9335
const base = `http://localhost:${PORT}`
const server = spawn('node', [fileURLToPath(new URL('../scripts/dev.mjs', import.meta.url))], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' })
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'e2e-'))}`, 'about:blank'], { stdio: 'ignore' })
const statusWithHost = (host) => new Promise((res, rej) => http.get({ host: 'localhost', port: PORT, path: '/', headers: { host } }, (r) => { r.resume(); res(r.statusCode) }).on('error', rej))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws, id = 0
const pending = new Map()
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.result.value
const goto = async (path) => { await send('Page.navigate', { url: base + path }); await sleep(1200) }
const results = []
const check = (name, ok, got) => { results.push(ok); console.log(ok ? '✅' : '❌', name, ok ? '' : JSON.stringify(got)) }

try {
  let list
  for (let i = 0; i < 30; i++) { try { list = await (await fetch(`http://localhost:${DEBUG}/json`)).json(); break } catch { await sleep(200) } }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
  await send('Page.enable')

  for (let i = 0; i < 30; i++) { try { await fetch(base); break } catch { await sleep(200) } }
  check('壞掉的 % 編碼回 400', (await fetch(`${base}/%E0%A4%A`)).status === 400)
  check('壞請求後伺服器還活著', (await fetch(base)).status === 200)
  await goto('/nope')
  check('錯誤的 Host 標頭回 403', (await statusWithHost('evil.example')) === 403)
  check('不存在的路徑顯示找不到', (await ev('document.body.textContent')).includes('找不到這一頁'))

  await goto('/tech/2026-12-17')
  check('直接開日期網址顯示該日', (await ev('document.querySelector("h1").textContent')) === '$ cat 2026-12-17.md')
  check('初始未讀 8 則', (await ev('document.querySelector(".c1 .sum").textContent')).includes('未讀 8'))

  await ev('document.querySelector("button[data-kind=read][data-id=\\"1\\"]").click()')
  await ev('document.querySelector("button[data-kind=bm][data-id=\\"3\\"]").click()')
  check('點已讀立即變 [x]', (await ev('document.querySelector("button[data-kind=read][data-id=\\"1\\"]").textContent')) === '[x] 已讀')
  check('未讀降為 7', (await ev('document.querySelector(".c1 .sum").textContent')).includes('未讀 7'))

  await send('Page.reload'); await sleep(1200)
  check('重整後仍在同一頁', (await ev('location.pathname')) === '/tech/2026-12-17')
  check('重整後已讀還在', (await ev('document.querySelector("button[data-kind=read][data-id=\\"1\\"]").getAttribute("aria-pressed")')) === 'true')
  check('重整後收藏還在', (await ev('document.querySelector("button[data-kind=bm][data-id=\\"3\\"]").getAttribute("aria-pressed")')) === 'true')

  await ev('window.__alive = 1')
  await ev('document.querySelector("nav a[href=\\"/tech/bookmarks\\"]").click()'); await sleep(600)
  check('點收藏連結用 pushState，不整頁重載', (await ev('location.pathname')) === '/tech/bookmarks' && (await ev('window.__alive')) === 1)
  check('收藏頁列出 1 則', (await ev('document.querySelector("h1").textContent')).includes('1 則'))
  await send('Page.reload'); await sleep(1200)
  check('收藏頁重整不跳走', (await ev('location.pathname')) === '/tech/bookmarks' && (await ev('document.querySelector("h1").textContent')).includes('1 則'))

  await send('Runtime.evaluate', { expression: 'history.back()' }); await sleep(800)
  check('上一頁回到日報頁', (await ev('location.pathname')) === '/tech/2026-12-17' && (await ev('!!document.querySelector(".wall")')))

  await goto('/tech/2026-12-13')
  check('不存在的日期顯示說明而不是壞掉', (await ev('document.body.textContent')).includes('沒有這一天的日報'))
  await goto('/tech')
  check('/tech 顯示最新一天，網址換成該日', (await ev('document.querySelector("h1").textContent')) === '$ cat 2026-12-17.md' && (await ev('location.pathname')) === '/tech/2026-12-17')
  await goto('/tech/2026-12-14')
  check('週一有雷達區', (await ev('document.body.textContent')).includes('新技術雷達'))
  await goto('/')
  check('入口頁單一日報撐滿寬度', (await ev('getComputedStyle(document.querySelector(".pn")).flexBasis')) === '100%' || (await ev('document.querySelector(".pn").getBoundingClientRect().width >= document.querySelector(".rail").getBoundingClientRect().width - 2')))
} catch (e) { console.log('❌ 腳本錯誤', e); results.push(false) } finally { chrome.kill(); server.kill(); process.exit(results.every(Boolean) ? 0 : 1) }
