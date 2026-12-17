import { createStore } from './store.js'
import { parseRoute, pathOf } from './route.js'
import { load } from './load.js'
import { esc, safeUrl } from './html.js'

const SECTIONS = { ai: 'AI 工具與平台更新', agent: 'Agent 開發實務', arch: '架構與系統設計', sec: '安全公告', radar: '新技術雷達' }
const SECTION_ORDER = Object.keys(SECTIONS)
const SHORT = { ai: 'AI 工具', agent: 'Agent', arch: '架構', sec: '安全', radar: '雷達' }
const DOW = '日一二三四五六'
const SITE = '個人日報網'

const md = (date) => { const [, m, d] = date.split('-'); return `${Number(m)}/${Number(d)}` }
const dowOf = (date) => '週' + DOW[new Date(`${date}T00:00:00`).getDay()]
const named = (map, key) => (Object.hasOwn(map, key) ? map[key] : key)
const sectionRank = (s) => (SECTION_ORDER.includes(s) ? SECTION_ORDER.indexOf(s) : SECTION_ORDER.length)
const bySection = (items) => [...items].sort((a, b) => sectionRank(a.section) - sectionRank(b.section))

const store = createStore()
const S = { vm: null, filter: 'all', saveFailed: !store.persistent }
const app = document.getElementById('app')

const svg = (p1, p2) => `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${esc(p1)}"/><path d="${esc(p2)}"/></svg>`
const link = (href, cls, attrs, inner) => `<a href="${esc(href)}" data-link${cls ? ` class="${cls}"` : ''}${attrs}>${inner}</a>`
const top = (extra = '') => `<header class="top"><b>${SITE}</b>${extra}</header>`
const message = (text) => `${top()}<p class="pn-empty note-pad">${text}</p>`

function panelHtml({ d, day, err }) {
  const items = day ? bySection(day.items).map((i) => [named(SHORT, i.section), i.title]) : []
  const lis = items.map(([t, s]) => `<li><small>${esc(t)}　</small>${esc(s)}</li>`).join('')
  const empty = err ? '讀不到日報，稍後重新整理看看。' : '還沒有日報。每日排程寫入後，這裡會列出當天的每一則。'
  const more = day ? `<span class="more">${md(day.date)} ${dowOf(day.date)}　進入全部 ${items.length} 則 →</span>` : ''
  return link(pathOf({ view: 'day', daily: d.id, date: null }), `pn th-${esc(d.theme)}`, ` aria-label="${esc(d.name)}"`,
    `<div class="pn-head"><div class="ico">${svg(...d.icon)}</div><div><span class="pn-name name">${esc(d.name)}</span><span class="pn-kick">${esc(d.kicker ?? '')}${day ? `　${items.length} 則` : ''}</span>${day?.sample ? '<span class="tag-sample">範例資料</span>' : ''}</div></div>` +
    `<div class="pn-body"><span class="lab">今天有什麼</span>${lis ? `<ul>${lis}</ul>` : `<p class="pn-empty">${esc(empty)}</p>`}${more}</div>`)
}

function viewEntry(vm) {
  if (vm.err) return message('讀不到日報清單，請重新整理。')
  const latest = vm.panels.map((p) => p.day?.date).filter(Boolean).sort().pop()
  return top(`<span class="meta">${latest ? `${esc(md(latest))} ${dowOf(latest)}` : ''}</span>`) +
    `<div class="wrap"><main class="rail" data-n="${vm.panels.length}" aria-label="日報列表">${vm.panels.map(panelHtml).join('')}</main></div>`
}

const shell = (inner) => `<div class="tk"><div class="in">${inner}</div></div>`

function navHtml(vm, cur) {
  const note = S.saveFailed ? '<span class="note">這個瀏覽器無法儲存，已讀與收藏不會保留</span>' : ''
  const cell = (r, label, view) => link(pathOf(r), '', cur === view ? ' aria-current="page"' : '', label)
  return `<nav aria-label="日報導覽">${link(pathOf({ view: 'entry' }), '', '', '← ' + SITE)}` +
    cell({ view: 'day', daily: vm.d.id, date: null }, esc(vm.d.name), 'day') +
    cell({ view: 'bm', daily: vm.d.id }, '收藏', 'bm') + note + '</nav>'
}

function archiveHtml(vm, curDate) {
  if (!vm.days.length) return ''
  return `<section class="arch" aria-labelledby="his"><h2 id="his">$ ls 過去的日期</h2>${vm.days.map((x) =>
    link(pathOf({ view: 'day', daily: vm.d.id, date: x.date }), '', x.date === curDate ? ' aria-current="page"' : '', `${md(x.date)} ${dowOf(x.date)}<span>${x.count} 則</span>`)).join('')}</section>`
}

function itemHtml(it, marks) {
  const read = marks.read.has(it.id)
  const bm = marks.bm.has(it.id)
  const btn = (kind, on, onLabel, offLabel) =>
    `<button type="button" aria-pressed="${on}" data-fk="${kind}-${esc(it.id)}" data-act="mark" data-kind="${kind}" data-id="${esc(it.id)}">${on ? onLabel : offLabel}</button>`
  return `<article class="it${read ? ' done' : ''}" id="i-${esc(it.id)}"><h3>${esc(it.title)}</h3><p class="s">${esc(it.summary)}</p>` +
    (it.counter ? `<p class="c"><b>反方　</b>${esc(it.counter)}</p>` : '') +
    `<div class="row">${btn('bm', bm, '[x] 已收藏', '[ ] 收藏')}${btn('read', read, '[x] 已讀', '[ ] 已讀')}` +
    `<span class="src">出處 <a href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener noreferrer">${esc(it.source || '連結')}</a></span></div></article>`
}

function viewDay(vm) {
  const head = navHtml(vm, 'day')
  if (vm.err) return shell(`${head}<p class="empty">讀不到日報，請重新整理。</p>${archiveHtml(vm, '')}`)
  if (!vm.days.length) return shell(`${head}<div class="card"><h1>$ cat today.md</h1><p class="empty">還沒有日報。每日排程寫入後會顯示在這裡。</p></div>`)
  if (vm.missing) return shell(`${head}<div class="card"><h1>$ cat ${esc(vm.missing)}.md</h1><p class="empty">沒有這一天的日報。平日才會產出，週末與假日沒有。</p></div>${archiveHtml(vm, '')}`)
  const { day, date } = vm
  const stale = vm.skipped?.length ? `<p class="note">${esc(vm.skipped.map(md).join('、'))} 的日報讀不到，目前顯示的是 ${esc(md(date))}。</p>` : ''
  const items = day.items
  const marks = store.getMarks(vm.dir, date)
  const pick = items.find((i) => i.id === day.pick)
  const seen = new Set(items.map((i) => i.section))
  const present = [...SECTION_ORDER.filter((s) => seen.has(s)), ...[...seen].filter((s) => !SECTION_ORDER.includes(s))]
  const filter = present.includes(S.filter) ? S.filter : 'all'
  const unread = items.filter((i) => !marks.read.has(i.id)).length
  const label = (s) => named(SECTIONS, s)
  const chips = ['all', ...present].map((s) => `<button type="button" aria-pressed="${filter === s}" data-act="filter" data-sec="${esc(s)}">${s === 'all' ? '全部' : esc(label(s))}</button>`).join('')
  const cards = present.filter((s) => filter === 'all' || filter === s).map((s) => {
    const list = items.filter((i) => i.section === s)
    return `<section class="card sec"><h2>${esc(label(s))}${s === 'radar' ? '<span class="wk">週一</span>' : ''}<span class="n">${list.length} 則</span></h2>${list.map((i) => itemHtml(i, marks)).join('')}</section>`
  }).join('')
  return shell(`${head}${stale}<header class="hd"><div class="card c1"><span class="lab mono">${esc(date)} ${dowOf(date)}</span><h1>$ cat ${esc(date)}.md</h1>` +
    `<p class="sum mono dim">${items.length} 則・未讀 ${unread} 則</p>${day.sample ? '<p><span class="tag-sample">範例資料</span></p>' : ''}</div>` +
    (pick ? `<section class="card c2" aria-labelledby="pk"><span class="lab mono">今日一篇</span><h2 class="pk" id="pk">${esc(pick.title)}</h2><p class="sum">${esc(pick.summary)}</p></section>` : '') + '</header>' +
    `<section class="chips" aria-label="篩選分區"><span class="mono dim chips-label">只看</span>${chips}</section>` +
    `<div class="wall">${cards}</div>${archiveHtml(vm, date)}`)
}

function viewBookmarks(vm) {
  const rows = vm.bookmarks.map((b) =>
    `<article class="it bm-it"><span class="dt">${esc(b.date)} ${dowOf(b.date)}・${esc(named(SHORT, b.section))}</span>` +
    `<h3>${link(`${pathOf({ view: 'day', daily: vm.d.id, date: b.date })}#i-${b.id}`, '', '', esc(b.title))}</h3>` +
    `<div class="row"><button type="button" aria-pressed="true" data-fk="bm-${esc(b.date)}-${esc(b.id)}" data-act="unmark" data-date="${esc(b.date)}" data-id="${esc(b.id)}">[x] 已收藏</button></div></article>`).join('')
  const archiveErr = vm.daysErr ? '<p class="note">日期清單讀不到，收藏仍可使用。</p>' : ''
  return shell(`${navHtml(vm, 'bm')}<div class="card"><span class="lab mono">$ cat bookmarks.md</span><h1>收藏（${vm.bookmarks.length} 則）</h1></div>` +
    (rows ? `<div class="card">${rows}</div>` : '<p class="empty">還沒有收藏。在每則下方按「[ ] 收藏」，會集中到這裡，跨日期都找得到。</p>') + archiveErr + archiveHtml(vm, ''))
}

const viewNotFound = () => message(`找不到這一頁。${link(pathOf({ view: 'entry' }), '', '', '回' + SITE)}`)

function titleOf(vm) {
  if (vm.rt.view === 'day' && vm.d) return `${vm.d.name}${vm.date ? ' ' + vm.date : ''}・${SITE}`
  if (vm.rt.view === 'bm' && vm.d) return `${vm.d.name}收藏・${SITE}`
  return SITE
}

function render() {
  const vm = S.vm
  const html = vm.rt.view === 'entry' ? viewEntry(vm) : vm.rt.view === 'day' ? viewDay(vm) : vm.rt.view === 'bm' ? viewBookmarks(vm) : viewNotFound()
  document.body.dataset.view = vm.rt.view === 'day' || vm.rt.view === 'bm' ? 'tech' : 'entry'
  document.title = titleOf(vm)
  const rail = app.querySelector('.rail')
  const sx = rail ? rail.scrollLeft : 0
  const sy = window.scrollY
  const focused = document.activeElement?.dataset?.fk
  app.innerHTML = html
  const r2 = app.querySelector('.rail')
  if (r2) { r2.style.scrollBehavior = 'auto'; r2.scrollLeft = sx; r2.style.scrollBehavior = '' }
  window.scrollTo(0, sy)
  if (focused) app.querySelector(`[data-fk="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true })
}

let navToken = 0
async function show({ resetScroll = false } = {}) {
  const token = ++navToken
  let vm
  try {
    vm = await load(store, parseRoute(location.pathname))
  } catch (e) {
    console.error(e)
    vm = { rt: { view: 'entry' }, err: e }
  }
  if (token !== navToken) return
  S.vm = vm
  if (vm.rt.view === 'day' && vm.rt.date === null && vm.date) history.replaceState(null, '', pathOf({ view: 'day', daily: vm.rt.daily, date: vm.date }))
  render()
  if (resetScroll) window.scrollTo(0, 0)
  if (location.hash.startsWith('#i-')) document.getElementById(location.hash.slice(1))?.scrollIntoView()
}

function navigate(href) {
  const u = new URL(href, location.href)
  history.pushState(null, '', u.pathname + u.search + u.hash)
  S.filter = 'all'
  show({ resetScroll: true })
}

function toggleMark(kind, id) {
  const { vm } = S
  const it = vm.day.items.find((x) => x.id === id)
  if (!it) return
  const on = !store.getMarks(vm.dir, vm.date)[kind].has(id)
  if (!store.setMark(vm.dir, vm.date, id, kind, on, { title: it.title, section: it.section })) S.saveFailed = true
  render()
}

function unmark(date, id) {
  if (!store.setMark(S.vm.dir, date, id, 'bm', false)) S.saveFailed = true
  S.vm = { ...S.vm, bookmarks: store.listBookmarks(S.vm.dir) }
  render()
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]')
  if (a && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault()
    navigate(a.getAttribute('href'))
    return
  }
  const b = e.target.closest('button[data-act]')
  if (!b) return
  const { act, kind, id, sec, date } = b.dataset
  if (act === 'filter') { S.filter = sec; render() }
  else if (act === 'mark') toggleMark(kind, id)
  else if (act === 'unmark') unmark(date, id)
})

window.addEventListener('popstate', () => { S.filter = 'all'; show() })
show()
