import { isDate, isName } from './rules.js'

const PATH = /^\/([^/]+)(?:\/([^/]+))?\/?$/

export function parseRoute(pathname) {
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

export function pathOf(r) {
  if (r.view === 'entry') return '/'
  if (r.view === 'bm') return `/${r.daily}/bookmarks`
  if (r.view === 'day') return r.date ? `/${r.daily}/${r.date}` : `/${r.daily}`
  return '/'
}
