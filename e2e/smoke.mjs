import { execSync, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const FIXTURES = new URL('./fixtures', import.meta.url).pathname
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = 18000 + Math.floor(Math.random() * 1000)
const DEBUG = 19000 + Math.floor(Math.random() * 1000)
const base = `http://127.0.0.1:${PORT}`
execSync('npx vite build', { stdio: 'ignore' })
const server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'e2e-'))}`, 'about:blank'], { stdio: 'ignore' })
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
  let blocked = null
  let slow = null
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) }
    if (d.method === 'Fetch.requestPaused') {
      const { requestId, request } = d.params
      const file = FIXTURES + new URL(request.url).pathname
      const serve = () => existsSync(file)
        ? send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: file.endsWith('.md') ? 'text/markdown' : 'application/json' }], body: readFileSync(file).toString('base64') })
        : send('Fetch.fulfillRequest', { requestId, responseCode: 404, body: '' })
      if (slow && request.url.endsWith(slow)) setTimeout(serve, 1500)
      else if (blocked && request.url.endsWith(blocked)) send('Fetch.fulfillRequest', { requestId, responseCode: 404, body: '' })
      else serve()
    }
  }
  await send('Page.enable')
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/data/*' }] })

  for (let i = 0; i < 30; i++) { try { await fetch(base); break } catch { await sleep(200) } }
  await goto('/nope')
  check('不存在的路徑顯示找不到', (await ev('document.body.textContent')).includes('找不到這一頁'))

  await goto('/tech/2026-12-17')
  check('直接開日期網址顯示該日', (await ev('document.querySelector("h1").textContent')) === '$ cat 2026-12-17.md')
  check('初始未讀 9 則', (await ev('document.querySelector(".c1 .sum").textContent')).includes('未讀 9'))

  await ev('document.querySelectorAll("#i-1 .row button")[1].click()')
  await ev('document.querySelector("#i-3 .row button:first-of-type").click()')
  check('點已讀立即變 [x]', (await ev('document.querySelectorAll("#i-1 .row button")[1].textContent')) === '[x] 已讀')
  check('未讀降為 8', (await ev('document.querySelector(".c1 .sum").textContent')).includes('未讀 8'))

  await send('Page.reload'); await sleep(1200)
  check('重整後仍在同一頁', (await ev('location.pathname')) === '/tech/2026-12-17')
  check('重整後已讀還在', (await ev('document.querySelectorAll("#i-1 .row button")[1].getAttribute("aria-pressed")')) === 'true')
  check('重整後收藏還在', (await ev('document.querySelector("#i-3 .row button:first-of-type").getAttribute("aria-pressed")')) === 'true')

  await ev('window.__alive = 1')
  await ev('document.querySelector("nav a[href=\\"/tech/bookmarks\\"]").click()'); await sleep(600)
  check('點收藏連結用 pushState，不整頁重載', (await ev('location.pathname')) === '/tech/bookmarks' && (await ev('window.__alive')) === 1)
  check('收藏頁列出 1 則', (await ev('document.querySelector("h1").textContent')).includes('1 則'))
  await send('Page.reload'); await sleep(1200)
  check('收藏頁重整不跳走', (await ev('location.pathname')) === '/tech/bookmarks' && (await ev('document.querySelector("h1").textContent')).includes('1 則'))

  await ev('document.querySelector(".bm-it button").click()'); await sleep(200)
  check('收藏頁按取消後項目消失', (await ev('document.querySelector("h1").textContent')).includes('0 則'))
  await send('Runtime.evaluate', { expression: 'history.back()' }); await sleep(800)
  check('上一頁回到日報頁', (await ev('location.pathname')) === '/tech/2026-12-17' && (await ev('!!document.querySelector(".wall")')))
  check('收藏被取消後日報頁的收藏鈕也回到未收藏', (await ev('document.querySelector("#i-3 .row button:first-of-type").getAttribute("aria-pressed")')) === 'false')
  await ev('document.querySelectorAll("#i-1 .row button")[1].click()'); await sleep(100)
  check('再按一次已讀會取消，未讀回到 9', (await ev('document.querySelector(".c1 .sum").textContent')).includes('未讀 9'))
  await ev('document.querySelectorAll(".chips button")[2].click()'); await sleep(100)
  check('篩選只留下選中的分區', (await ev('document.querySelectorAll(".wall .sec").length')) === 1 && (await ev('document.querySelector(".wall .sec h2").textContent')).startsWith('Agent 開發實務'))
  await ev('document.querySelector("nav a[href=\\"/tech/bookmarks\\"]").click()'); await sleep(600)
  const act = await ev('document.activeElement ? document.activeElement.tagName + "#" + document.activeElement.id + " " + location.pathname : "none"'); check('換頁後焦點移到主要內容', act.startsWith('MAIN#main'), act)

  await goto('/tech/2026-12-13')
  check('不存在的日期顯示說明而不是壞掉', (await ev('document.body.textContent')).includes('沒有這一天的日報'))
  await goto('/tech')
  check('/tech 顯示最新一天，網址維持 /tech', (await ev('document.querySelector("h1").textContent')) === '$ cat 2026-12-17.md' && (await ev('location.pathname')) === '/tech')
  blocked = '/data/tech/2026-12-17.json'
  await goto('/tech')
  check('最新一天讀不到時退回前一天，提示被跳過的日期並把網址換成該日', (await ev('document.body.textContent')).includes('12/17 的日報讀不到') && (await ev('location.pathname')) === '/tech/2026-12-16')
  blocked = null
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-15\\"]").click()'); await sleep(600)
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-16\\"]").click()'); await sleep(600)
  check('退回後再點回該日，顯示該日內容', (await ev('document.querySelector("h1").textContent')) === '$ cat 2026-12-16.md')
  await goto('/tech/2026-12-17')
  check('首次載入不搶焦點', (await ev('document.activeElement.tagName')) === 'BODY')
  slow = '/data/tech/2026-12-14.json'
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-14\\"]").click()'); await sleep(100)
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-15\\"]").click()'); await sleep(2500)
  slow = null
  check('慢的舊載入不蓋掉新頁', (await ev('document.querySelector("h1").textContent + " " + location.pathname')) === '$ cat 2026-12-15.md /tech/2026-12-15')
  await goto('/tech/2026-12-17')
  await ev('window.__alive = 2')
  check('只有標了 body 的那則才有「讀全文」', (await ev('document.querySelectorAll(".it .full").length')) === 1 && (await ev('!!document.querySelector("#i-9 .full")')))
  await ev('document.querySelector("#i-9 .full").click()'); await sleep(800)
  check('點讀全文用 pushState，不整頁重載', (await ev('location.pathname')) === '/tech/2026-12-17/9' && (await ev('window.__alive')) === 2)
  check('內頁有標題、網頁標題與多段重點', (await ev('document.querySelector("h1").textContent')).includes('打造有效的 AI agent') && (await ev('document.title')).includes('打造有效的 AI agent') && (await ev('document.querySelectorAll(".md h2").length')) >= 5)
  check('內頁表格渲染成 table，有表頭與五列', (await ev('document.querySelectorAll(".md table th").length')) === 3 && (await ev('document.querySelectorAll(".md table tbody tr").length')) === 5)
  check('內頁外部連結只放行 https 並帶 noopener', (await ev('[...document.querySelectorAll(".md a, .art-meta a[target]")].every((a) => a.href.startsWith("https://") && a.rel.includes("noopener"))')))
  await ev('document.querySelector(".art-meta a:not([target])").click()'); await sleep(800)
  check('從內頁回日報，焦點落在該則', (await ev('document.activeElement.id')) === 'i-9' && (await ev('location.pathname + location.hash')) === '/tech/2026-12-17#i-9')
  await goto('/tech/2026-12-17/9')
  check('直接開內頁網址或重整都看得到全文', (await ev('document.querySelector("h1").textContent')).includes('打造有效的 AI agent') && (await ev('!!document.querySelector(".md table")')))
  await goto('/tech/2026-12-17/2')
  check('沒有全文的一則直接開網址時說明沒有全文', (await ev('document.querySelector(".art .empty").textContent')).includes('沒有全文整理'))
  await goto('/tech/2026-12-17/zzz')
  check('不存在的 id 顯示找不到', (await ev('document.body.textContent')).includes('找不到這一頁'))
  blocked = '/data/tech/2026-12-17/9.md'
  await goto('/tech/2026-12-17/9')
  check('全文讀不到時顯示提示並保留摘要與原文連結', (await ev('document.body.textContent')).includes('讀不到全文') && (await ev('!!document.querySelector(".art-sum")')) && (await ev('!!document.querySelector(".art-meta a[target]")')))
  blocked = null
  await goto('/tech/2026-12-17')
  await ev('document.querySelector("#i-3 .row button:first-of-type").click()')
  await ev('document.querySelector("nav a[href=\\"/tech/bookmarks\\"]").click()'); await sleep(600)
  await ev('document.querySelector(".bm-it h3 a").click()'); await sleep(600)
  check('從收藏頁點進單則後，焦點落在該則', (await ev('document.activeElement.id')) === 'i-3' && (await ev('location.pathname + location.hash')) === '/tech/2026-12-17#i-3')
  blocked = '/data/dailies.json'
  await goto('/')
  check('登記檔讀不到時顯示提示且有主要內容區', (await ev('document.body.textContent')).includes('讀不到日報清單') && (await ev('!!document.querySelector("main#main")')))
  blocked = null
  await goto('/tech/2026-12-14')
  check('週一有雷達區', (await ev('document.body.textContent')).includes('新技術雷達'))
  await goto('/')
  check('入口頁單一日報撐滿寬度', (await ev('getComputedStyle(document.querySelector(".pn")).flexBasis')) === '100%' || (await ev('document.querySelector(".pn").getBoundingClientRect().width >= document.querySelector(".rail").getBoundingClientRect().width - 2')))
} catch (e) { console.log('❌ 腳本錯誤', e); results.push(false) } finally { chrome.kill(); server.kill(); process.exit(results.every(Boolean) ? 0 : 1) }
