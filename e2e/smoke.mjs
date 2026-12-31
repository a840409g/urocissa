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
  let rewrite = null
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) }
    if (d.method === 'Fetch.requestPaused') {
      const { requestId, request } = d.params
      let pathname = new URL(request.url).pathname
      if (rewrite && pathname === rewrite[0]) pathname = rewrite[1]
      const file = FIXTURES + pathname
      const serve = () => existsSync(file)
        ? send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: file.endsWith('.md') ? 'text/markdown' : 'application/json' }], body: readFileSync(file).toString('base64') })
        : send('Fetch.fulfillRequest', { requestId, responseCode: 404, body: '' })
      if (slow && request.url.endsWith(slow)) setTimeout(serve, 1500)
      else if (blocked && request.url.endsWith(blocked)) send('Fetch.fulfillRequest', { requestId, responseCode: 404, body: '' })
      else serve()
    }
  }
  const view = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.enable')
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/data/*' }] })

  for (let i = 0; i < 30; i++) { try { await fetch(base); break } catch { await sleep(200) } }
  await goto('/nope')
  check('不存在的路徑顯示找不到', (await ev('document.body.textContent')).includes('找不到這一頁'))

  await goto('/a/b/c/d'); await send('Page.reload'); await sleep(1200)
  check('重整找不到的頁面後不會每一幀空轉耗電', (await ev('(async()=>{let n=0;const raf=requestAnimationFrame;window.requestAnimationFrame=(f)=>{n++;return raf(f)};await new Promise((r)=>setTimeout(r,300));return n})()')) < 3)
  await goto('/tech/2026-12-17')
  check('直接開日期網址顯示該日', (await ev('document.querySelector(".hero .meta").textContent')).startsWith('2026-12-17'))
  check('初始未讀 9 則', (await ev('document.querySelector(".hero .meta").textContent')).includes('未讀 9'))

  await ev('document.querySelectorAll("#i-1 .row button")[1].click()')
  await ev('document.querySelector("#i-3 .row button:first-of-type").click()')
  check('點已讀立即變 [x]', (await ev('document.querySelectorAll("#i-1 .row button")[1].textContent')) === '[x] 已讀')
  check('未讀降為 8', (await ev('document.querySelector(".hero .meta").textContent')).includes('未讀 8'))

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
  check('上一頁回到日報頁', (await ev('location.pathname')) === '/tech/2026-12-17' && (await ev('!!document.querySelector(".hero")')))
  check('收藏被取消後日報頁的收藏鈕也回到未收藏', (await ev('document.querySelector("#i-3 .row button:first-of-type").getAttribute("aria-pressed")')) === 'false')
  await ev('document.querySelectorAll("#i-1 .row button")[1].click()'); await sleep(100)
  check('再按一次已讀會取消，未讀回到 9', (await ev('document.querySelector(".hero .meta").textContent')).includes('未讀 9'))
  await ev('document.querySelectorAll(".chips button")[2].click()'); await sleep(100)
  check('篩選只留下選中的分區', (await ev('document.querySelectorAll(".sb").length')) === 1 && (await ev('document.querySelector(".sb h2").textContent')).startsWith('Agent 開發實務'))
  await ev('document.querySelector("nav a[href=\\"/tech/bookmarks\\"]").click()'); await sleep(600)
  const act = await ev('document.activeElement ? document.activeElement.tagName + "#" + document.activeElement.id + " " + location.pathname : "none"'); check('換頁後焦點移到主要內容', act.startsWith('MAIN#main'), act)

  await goto('/tech/2026-12-17')
  await ev('document.querySelector("#i-3 .row button").click()'); await sleep(100)
  await ev('document.querySelector("nav a[href=\\"/tech/bookmarks\\"]").click()'); await sleep(600)
  await ev('document.querySelector(".bm-it h3 a").click()'); await sleep(600)
  check('收藏今日一篇後從收藏頁點回，焦點落在橫幅', (await ev('document.activeElement.id')) === 'i-3' && (await ev('!!document.activeElement.closest(".hero")')))
  await ev('document.querySelector("#i-3 .row button").click()'); await sleep(100)

  await goto('/tech/2026-12-13')
  check('不存在的日期顯示說明而不是壞掉', (await ev('document.body.textContent')).includes('沒有這一天的日報'))
  await goto('/tech')
  check('/tech 顯示最新一天，網址維持 /tech', (await ev('document.querySelector(".hero .meta").textContent')).startsWith('2026-12-17') && (await ev('location.pathname')) === '/tech')
  blocked = '/data/tech/2026-12-17.json'
  await goto('/tech')
  check('最新一天讀不到時退回前一天，提示被跳過的日期並把網址換成該日', (await ev('document.body.textContent')).includes('12/17 的日報讀不到') && (await ev('location.pathname')) === '/tech/2026-12-16')
  blocked = null
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-15\\"]").click()'); await sleep(600)
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-16\\"]").click()'); await sleep(600)
  check('退回後再點回該日，顯示該日內容', (await ev('document.querySelector(".hero .meta").textContent')).startsWith('2026-12-16'))
  await goto('/tech/2026-12-17')
  check('首次載入不搶焦點', (await ev('document.activeElement.tagName')) === 'BODY')
  slow = '/data/tech/2026-12-14.json'
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-14\\"]").click()'); await sleep(100)
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-15\\"]").click()'); await sleep(2500)
  slow = null
  check('慢的舊載入不蓋掉新頁', (await ev('document.querySelector(".hero .meta").textContent.slice(0, 10) + " " + location.pathname')) === '2026-12-15 /tech/2026-12-15')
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
  check('沒寫重點的則，全文頁上方仍有摘要', (await ev('document.querySelector("p.art-sum").textContent.length')) > 0)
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
  check('分區只有今日一篇時，不留下空的分區標題', !(await ev('[...document.querySelectorAll(".sb h2")].some((h) => h.textContent.includes("AI 工具"))')))
  await ev('document.querySelectorAll(".chips button")[1].click()'); await sleep(100)
  check('單獨篩選那一區時，說明它在上方橫幅', (await ev('document.querySelector(".sb .empty")?.textContent')) === '這一區只有上方的今日一篇。')
  await view(1280, 500)
  await goto('/tech/2026-12-17')
  await ev('scrollTo(0, 1000)'); await sleep(200)
  const dayAt = await ev('scrollY')
  await ev('document.querySelector(".arch a[href=\\"/tech/2026-12-15\\"]").click()'); await sleep(600)
  await send('Page.reload'); await sleep(1200)
  slow = '/data/tech/2026-12-17.json'
  await ev('scrollTo(0, 0)'); await ev('history.back()'); await sleep(700)
  check('從另一天按上一頁，資料還沒到時不在舊內容上亂捲', (await ev('document.querySelector(".hero .meta").textContent')).startsWith('2026-12-15') && (await ev('scrollY')) === 0, await ev('scrollY'))
  await sleep(2000); slow = null
  check('資料到了才回到那一天剛才看的位置', dayAt === 1000 && (await ev('document.querySelector(".hero .meta").textContent')).startsWith('2026-12-17') && Math.abs((await ev('scrollY')) - dayAt) < 50, await ev('scrollY'))
  await send('Emulation.clearDeviceMetricsOverride')
  await goto('/')
  check('入口頁有技術與財經兩塊，財經塊用財經主題', (await ev('document.querySelectorAll(".bn").length')) === 2 && (await ev('!!document.querySelector(".bn.th-finance")')) && (await ev('document.querySelector(".bn.th-finance").textContent')).includes('美股'))
  check('入口頁今日一篇只放大顯示，不在右側清單重複', (await ev('document.querySelector(".bn.th-tech .bn-title").textContent')).includes('工具權限') && !(await ev('document.querySelector(".bn.th-tech .bn-rest").textContent')).includes('工具權限'))
  check('入口頁超過 6 則時寫出還有幾則', (await ev('document.querySelectorAll(".bn.th-tech li").length')) === 6 && (await ev('document.querySelector(".bn.th-tech .bn-more").textContent')) === '還有 2 則')
  check('財經橫幅用行情數字畫圖，缺值顯示「–」', (await ev('document.querySelectorAll(".bn.th-finance .fig-r").length')) === 9 && (await ev('document.querySelector(".bn.th-finance").textContent')).includes('台積電 ADR–') && (await ev('[...document.querySelectorAll(".bn.th-finance .bn-rest .bar i")].map((b) => b.style.left + b.style.width).join()')).startsWith('0%50%,50%'))

  await goto('/finance')
  check('財經日報頁標題是今日一篇，套用財經主題', (await ev('document.querySelectorAll("h1").length')) === 1 && (await ev('document.querySelector("#i-ai-server-orders h1").textContent')).length > 0 && (await ev('!!document.querySelector(".tk.th-finance")')))
  check('行情帶有六格，台積電 ADR 沒有數字時顯示「–」而不是 NaN', (await ev('document.querySelectorAll(".mk-c").length')) === 6 && (await ev('[...document.querySelectorAll(".mk-c")].map((c) => c.textContent).join("|")')).includes('台積電 ADR–') && !(await ev('document.body.textContent')).includes('NaN'))
  check('漲跌帶 ▲▼ 符號，漲紅跌綠（台股慣例）', (await ev('document.querySelector(".mk-c .dn").textContent')).startsWith('▼ 0.32%') && (await ev('document.querySelector(".mk-c .up").textContent')).startsWith('▲') && (await ev('getComputedStyle(document.querySelector(".mk-c .up")).color')) === 'rgb(196, 22, 28)' && (await ev('getComputedStyle(document.querySelector(".mk-c .dn")).color')) === 'rgb(11, 122, 59)')
  check('台股盤勢顯示加權、成交量與強弱類股', (await ev('document.querySelector(".tw-idx").textContent')) === '23,100.20' && (await ev('document.querySelector(".tw-dl").textContent')).includes('3,850 億') && (await ev('document.querySelector(".tw-dl").textContent')).includes('電子、航運'))
  check('三大法人條形圖：外資賣超向左到邊，投信買超向右', (await ev('document.querySelectorAll(".inst").length')) === 3 && (await ev('document.querySelector(".inst .bar i").style.width')) === '50%' && (await ev('document.querySelector(".inst .bar i").style.left')) === '0%' && (await ev('document.querySelectorAll(".inst .bar i")[1].style.left')) === '50%' && (await ev('document.querySelector(".inst-v").textContent')).startsWith('▼ −52.3'))
  check('五個分區依美股、台股、題材、總經、公司的順序，名稱是財經的', (await ev('[...document.querySelectorAll(".chips button")].map((b) => b.textContent).join("|")')) === '全部|美股與國際盤|台股昨日盤勢|題材|總經與央行|公司與財報' && (await ev('[...document.querySelectorAll(".sb h2")].map((h) => h.firstChild.textContent).join("|")')) === '美股與國際盤|台股昨日盤勢|題材|總經與央行|公司與財報')
  check('每則顯示「風險」，不出現技術日報的「反方」', (await ev('document.querySelectorAll(".it p.c").length')) === 6 && (await ev('document.querySelector(".it p.c").textContent')).startsWith('風險') && !(await ev('document.body.textContent')).includes('反方'))
  check('今日一篇只在橫幅出現，不在下方重複', (await ev('document.querySelectorAll("#i-ai-server-orders").length')) === 1 && (await ev('document.querySelectorAll(".rw").length')) === 5)
  check('有 body 的則都有讀全文，不再只有今日一篇', (await ev('[...document.querySelectorAll(".it .full")].map((a) => a.getAttribute("href")).join()')) === '/finance/2026-12-23/ai-server-orders,/finance/2026-12-23/fed-pace')
  const pts = (sel) => ev(`[...document.querySelectorAll('${sel} .pts li')].map((l) => l.textContent).join('|')`)
  check('寫了三點重點的則顯示條列，不顯示段落', (await pts('#i-fed-pace')).startsWith('說了什麼：兩位官員') && (await pts('#i-fed-pace')).split('|').length === 3 && !(await ev('!!document.querySelector("#i-fed-pace p.s")')))
  check('沒寫重點的則照舊顯示段落', (await ev('document.querySelector("#i-margin-guide p.s").textContent')).startsWith('管理層指引') && (await pts('#i-margin-guide')) === '')
  await ev('document.querySelector("#i-fed-pace .full").click()'); await sleep(900)
  check('從重點點進全文，看到內文而且不重複三點', (await ev('location.pathname')) === '/finance/2026-12-23/fed-pace' && (await ev('document.querySelector(".md").textContent')).startsWith('降息放緩的關鍵') && (await pts('.art')) === '')
  blocked = '/data/finance/2026-12-23/fed-pace.md'
  await goto('/finance/2026-12-23/fed-pace')
  check('內文讀不到時改顯示三點，頁面不會只剩標題', (await pts('.art')).split('|').length === 3 && (await ev('document.querySelector(".art .empty").textContent')).includes('讀不到全文'))
  blocked = null
  rewrite = ['/data/finance/2026-12-23.json', '/data/finance/pick-points.json']
  await goto('/finance')
  check('今日一篇有重點時，內頁橫幅也是三點', (await pts('.hero')).split('|').length === 3 && !(await ev('!!document.querySelector(".hero p.s")')))
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await goto('/')
  check('首頁橫幅顯示今日一篇的三點，手機上每點最多兩行、不會撐寬頁面', (await pts('.bn.th-finance .bn-pick')).split('|').length === 3 && (await ev('[...document.querySelectorAll(".bn-pick .pts li")].every((l) => l.getBoundingClientRect().height <= 2.1 * parseFloat(getComputedStyle(l).lineHeight))')) && (await ev('document.documentElement.scrollWidth')) <= 390)
  await send('Emulation.clearDeviceMetricsOverride')
  rewrite = null
  await goto('/finance')
  await ev('document.querySelector(".hero .full").click()'); await sleep(900)
  check('點今日一篇的讀全文進到全文頁，顯示 Markdown 表格與財經分區名', (await ev('location.pathname')) === '/finance/2026-12-23/ai-server-orders' && (await ev('!!document.querySelector(".md table")')) && (await ev('document.querySelector(".art .lab").textContent')).includes('題材'))
  await goto('/tech/2026-12-17')
  check('技術日報不受影響：沒有行情區塊也沒有財經樣式', !(await ev('!!document.querySelector(".mk-strip, .tw-board, .tk.th-finance")')) && (await ev('document.querySelector(".hero .meta").textContent')).startsWith('2026-12-17'))
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await goto('/finance')
  check('手機寬度 390：沒有橫向捲動，行情帶至少兩欄', (await ev('document.documentElement.scrollWidth')) <= 390 && (await ev('new Set([...document.querySelectorAll(".mk-c")].map((c) => Math.round(c.getBoundingClientRect().left))).size')) >= 2)
  await send('Emulation.clearDeviceMetricsOverride')
  await goto('/finance')
  await ev('document.querySelector("#i-ai-server-orders .row button:first-of-type").click()')
  await ev('document.querySelector("nav a[href=\\"/finance/bookmarks\\"]").click()'); await sleep(600)
  check('財經收藏頁用財經分區名與一般標題，不出現終端機指令樣式', (await ev('document.querySelector(".bm-it .dt").textContent')).includes('題材') && !(await ev('document.body.textContent')).includes('$ cat') && !(await ev('document.body.textContent')).includes('$ ls'))
  rewrite = ['/data/finance/index.json', '/data/finance/empty-index.json']
  await goto('/finance')
  check('財經日報還沒有資料時，標題是日報名稱並說明還沒有日報', (await ev('document.querySelector("h1").textContent')) === '財經日報' && (await ev('document.body.textContent')).includes('還沒有日報'))
  rewrite = null
  const nav = (sel) => ev(`document.querySelector('${sel}')?.textContent.replace(/\\s+/g, ' ').trim()`)
  const opened = () => ev('[...document.querySelectorAll(".jp")].filter((b) => b.querySelector(".jp-name").offsetWidth > 20).map((b) => b.ariaLabel).join()')
  const mouse = (type, x, y, rest = {}) => send('Input.dispatchMouseEvent', { type, x, y, ...rest })
  const wheel = async (dy) => { await mouse('mouseWheel', 300, 300, { deltaX: 0, deltaY: dy }); await sleep(500) }
  const press = async (key, code) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, text: key === 'Enter' && type === 'keyDown' ? '\r' : undefined }) }
  const click = async (sel) => { const [x, y] = await ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`); await mouse('mousePressed', x, y, { button: 'left', clickCount: 1 }); await mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 }); await sleep(1200) }
  await view(1280, 500)
  await goto('/')
  check('報讀器念橫幅時，右側清單與還有幾則也念得到', (await ev('document.querySelector(".bn.th-tech").getAttribute("aria-describedby").split(" ").map((id) => document.getElementById(id).textContent).join("")')).includes('還有 2 則'))
  check('入口頁導覽一開始預告下一份與它的頭條', (await nav('.nx')).startsWith('下一份 財經日報AI 伺服器') && (await opened()) === '技術日報')
  await click('.nx')
  check('按下一份會滑到財經橫幅，預告換成回到第一份', (await ev('document.querySelector(".jp[aria-current]").ariaLabel')) === '財經日報' && (await ev('Math.abs(document.querySelector(".bn.th-finance").getBoundingClientRect().top) < 3 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2')) && (await nav('.nx')) === '回到 技術日報')
  await wheel(-60)
  check('往上滑時預告換成上一份', (await nav('.nx')).startsWith('上一份 技術日報'), await nav('.nx'))
  await click('.nx')
  check('按上一份會回到技術橫幅', (await ev('scrollY')) < 60 && (await ev('document.querySelector(".jp[aria-current]").ariaLabel')) === '技術日報', await ev('scrollY'))
  await click('.nx'); await wheel(-60); await wheel(40)
  check('再往下滑，預告換回來', (await nav('.nx')) === '回到 技術日報', await nav('.nx'))
  const before = await ev('scrollY')
  await click('.bn.th-finance .bn-title')
  check('點財經橫幅進到內頁', (await ev('location.pathname')) === '/finance')
  await ev('history.back()'); await sleep(1000)
  check('從內頁按上一頁，回到剛才看的位置', Math.abs((await ev('scrollY')) - before) < 50, [before, await ev('scrollY')])
  await send('Page.reload'); await sleep(1200)
  check('重新整理也停在剛才看的位置', Math.abs((await ev('scrollY')) - before) < 50, await ev('scrollY'))
  await ev('scrollTo(0, 0)'); await sleep(200)
  const [hx, hy] = await ev('(()=>{const r=document.querySelectorAll(".jp")[1].getBoundingClientRect();return [r.left+r.width/2,r.top+20]})()')
  await mouse('mouseMoved', hx, hy); await sleep(400)
  check('滑到另一個圖示時只有它展開名稱，游標還在它上面', (await opened()) === '財經日報' && (await ev(`document.elementFromPoint(${hx},${hy}).closest(".jp").ariaLabel`)) === '財經日報')
  await mouse('mouseMoved', 300, 200); await sleep(400)
  check('滑鼠離開後名稱回到目前這份', (await opened()) === '技術日報')
  const [cx, cy] = await ev('(()=>{const r=document.querySelector(".jp[aria-current]").getBoundingClientRect();return [r.left+20,r.top+20]})()')
  await ev('document.querySelector(".nx").focus()'); await press('Tab', 9); await press('Tab', 9); await mouse('mouseMoved', cx, cy); await sleep(400)
  check('鍵盤焦點和滑鼠停在不同圖示時，只展開滑鼠指的那個', (await opened()) === '技術日報', await opened())
  await mouse('mouseMoved', 300, 200)
  await ev('document.querySelector(".nx").focus()'); await press('Tab', 9); await press('Tab', 9); await sleep(400)
  check('用鍵盤移到圖示也會展開名稱', (await opened()) === '財經日報')
  await press('Enter', 13); await sleep(1200)
  check('按 Enter 跳到該份', (await ev('document.querySelector(".jp[aria-current]").ariaLabel')) === '財經日報' && (await ev('scrollY')) > 0)
  check('用鍵盤跳過去後，焦點也在該份橫幅', await ev('document.activeElement === document.querySelector(".bn.th-finance")'))
  check('跳轉後導覽還在', await ev('!!document.querySelector(".fn")'))
  await view(1280, Math.ceil(await ev('scrollY + [...document.querySelectorAll(".bn")].at(-1).getBoundingClientRect().bottom')) + 10)
  await sleep(300)
  check('視窗拉高到橫幅剛好放得下時導覽會收起，不會被自己的留白撐住或反覆出現', !(await ev('(async()=>{let seen=false;for(let i=0;i<30;i++){dispatchEvent(new Event("resize"));await new Promise(requestAnimationFrame);seen||=!!document.querySelector(".fn")}return seen})()')))
  await view(1280, 2000)
  await goto('/')
  check('一次看得完全部日報時不顯示導覽', !(await ev('!!document.querySelector(".fn")')))
  await view(390, 700)
  await goto('/')
  check('手機寬度：沒有橫向捲動，導覽按鈕寬高都至少 44px', (await ev('document.documentElement.scrollWidth')) <= 390 && (await ev('Math.min(...[...document.querySelectorAll(".fn button")].flatMap((b) => [b.offsetWidth, b.offsetHeight]))')) >= 44)
  await ev('scrollTo(0, document.documentElement.scrollHeight)'); await sleep(400)
  const offset = await ev('(()=>{const mid=(e)=>{const r=e.getBoundingClientRect();return r.top+r.height/2};return Math.abs(mid(document.querySelector(".nx b"))-mid(document.querySelector(".nx")))})()')
  check('手機上預告只有一行時垂直置中', (await nav('.nx')) === '回到 技術日報' && offset < 2, offset)
  await send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34, right: 40 } }); await sleep(400)
  const gaps = await ev('(()=>{const bar=document.querySelector(".fn-bar").getBoundingClientRect();const j=document.querySelector(".jp[aria-current]"),r=j.getBoundingClientRect(),n=document.querySelector(".nx").getBoundingClientRect(),i=j.querySelector("svg").getBoundingClientRect();return [r.top-bar.top-1,innerHeight-r.bottom,innerWidth-r.right,innerHeight-n.bottom,Math.max(0,i.bottom-(innerHeight-34))]})()')
  check('有 Home 橫條的手機上，按鈕底色填滿到螢幕邊，圖示仍在安全區內', gaps.every((g) => Math.abs(g) < 1), gaps)
  await send('Emulation.setSafeAreaInsetsOverride', { insets: {} })
  rewrite = ['/data/tech/2026-12-17.json', '/data/tech/no-pick.json']
  await goto('/')
  check('當天沒有選今日一篇時，入口頁不把第一則說成今日一篇', (await ev('document.querySelector(".bn.th-tech .bn-title").textContent')).length > 0 && !(await ev('document.querySelector(".bn.th-tech").textContent')).includes('今日一篇'))
  await goto('/tech')
  check('當天沒有選今日一篇時，日報頁標題是日報名稱，每則都列在下方', (await ev('document.querySelector("h1").textContent')) === '技術日報' && (await ev('document.querySelectorAll(".rw").length')) === 2)
  await view(1280, 300)
  rewrite = ['/data/dailies.json', '/data/dailies.tech-only.json']
  await goto('/')
  check('入口頁單一日報撐滿寬度，也沒有導覽', !(await ev('!!document.querySelector(".fn")')) && (await ev('document.querySelectorAll(".bn").length')) === 1 && (await ev('document.querySelector(".bn").getBoundingClientRect().width')) === (await ev('document.documentElement.clientWidth')))
  rewrite = null
} catch (e) { console.log('❌ 腳本錯誤', e); results.push(false) } finally { chrome.kill(); server.kill(); process.exit(results.every(Boolean) ? 0 : 1) }
