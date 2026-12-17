import { isDate, isName } from './data/rules.ts'
import type { Route } from './types.ts'

const PATH = /^\/([^/]+)(?:\/([^/]+))?\/?$/

export function parseRoute(pathname: string): Route {
  if (pathname === '/') return { view: 'entry' }
  const m = PATH.exec(pathname)
  if (!m) return { view: 'notfound' }
  const [, daily, rest] = m
  if (!isName(daily)) return { view: 'notfound' }
  if (rest === undefined) return { view: 'day', daily, date: null }
  if (rest === 'bookmarks') return { view: 'bm', daily }
  if (isDate(rest)) return { view: 'day', daily, date: rest }
  return { view: 'notfound' }
}

export function pathOf(r: Route): string {
  if (r.view === 'bm') return `/${r.daily}/bookmarks`
  if (r.view === 'day') return r.date ? `/${r.daily}/${r.date}` : `/${r.daily}`
  return '/'
}
