import type { Bookmark, Daily, Day, DayEntry, Panel, Route, Vm } from '../types.ts'
import type { createStore } from './store.ts'

type Store = ReturnType<typeof createStore>
type Tried<T> = [T, null] | [null, Error]

const tryLoad = async <T>(fn: () => Promise<T> | T): Promise<Tried<T>> => {
  try { return [await fn(), null] } catch (e) { return [null, e as Error] }
}

const MAX_TRIES = 3
const KNOWN_THEMES = ['tech', 'finance']

async function latestGood(store: Store, dir: string, days: DayEntry[]) {
  const skipped: string[] = []
  let firstErr: Error | null = null
  for (const { date } of days.slice(0, MAX_TRIES)) {
    const [day, err] = await tryLoad(() => store.getDay(dir, date))
    if (day) return { day: day as Day, date, err: null, skipped }
    skipped.push(date)
    firstErr ??= err
  }
  return { day: null, date: days[0]?.date, err: firstErr, skipped }
}

async function loadPanel(store: Store, d: Daily): Promise<Panel> {
  const [days, err] = await tryLoad(() => store.listDays(d.dir))
  if (err) return { d, days: [], day: null, err }
  const { day, err: dayErr } = await latestGood(store, d.dir, days)
  return { d, days, day, err: dayErr }
}

async function loadItem(store: Store, rt: Extract<Route, { view: 'item' }>, d: Daily): Promise<Vm> {
  const [day, dayErr] = await tryLoad(() => store.getDay(d.dir, rt.date))
  if (dayErr) return { kind: 'item', rt, d, date: rt.date, day: null, item: null, body: null, err: dayErr }
  const item = day.items.find((i) => i.id === rt.id)
  if (!item) return { kind: 'notfound', rt: { view: 'notfound' }, dailies: [d] }
  if (!item.body) return { kind: 'item', rt, d, date: rt.date, day, item, body: null, err: null }
  const [body, bodyErr] = await tryLoad(() => store.getBody(d.dir, rt.date, rt.id))
  return { kind: 'item', rt, d, date: rt.date, day, item, body, err: bodyErr }
}

export async function load(store: Store, rt: Route): Promise<Vm> {
  const [dailies, err] = await tryLoad(() => store.listDailies())
  if (err) return { kind: 'fail', rt: { view: 'entry' }, err }
  if (rt.view === 'entry') return { kind: 'entry', rt, dailies, panels: await Promise.all(dailies.map((d) => loadPanel(store, d))) }
  if (rt.view === 'notfound') return { kind: 'notfound', rt, dailies }
  const d = dailies.find((x) => x.id === rt.daily)
  if (!d || !d.theme || !KNOWN_THEMES.includes(d.theme)) return { kind: 'notfound', rt: { view: 'notfound' }, dailies }
  const dir = d.dir
  if (rt.view === 'item') return loadItem(store, rt, d)
  const [days, daysErr] = await tryLoad(() => store.listDays(dir))
  if (rt.view === 'bm') return { kind: 'bm', rt, d, dir, days: days ?? [], daysErr, bookmarks: store.listBookmarks(dir) }
  if (daysErr) return { kind: 'day', rt, d, dir, days: [], err: daysErr }
  if (!days.length) return { kind: 'day', rt, d, dir, days }
  if (rt.date === null) return { kind: 'day', rt, d, dir, days, ...(await latestGood(store, dir, days)) }
  const date = rt.date
  if (!days.some((x) => x.date === date)) return { kind: 'day', rt, d, dir, days, missing: date }
  const [day, dayErr] = await tryLoad(() => store.getDay(dir, date))
  return { kind: 'day', rt, d, dir, days, date, day, err: dayErr }
}
