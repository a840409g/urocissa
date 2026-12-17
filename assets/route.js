const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const PATH = /^\/([a-z][a-z0-9-]*)(?:\/([^/]+))?\/?$/

export function parseRoute(pathname) {
  if (pathname === '/') return { view: 'entry' }
  const m = PATH.exec(pathname)
  if (!m) return { view: 'notfound' }
  const [, daily, rest] = m
  if (rest === undefined) return { view: 'day', daily, date: null }
  if (rest === 'bookmarks') return { view: 'bm', daily }
  if (DATE.test(rest)) return { view: 'day', daily, date: rest }
  return { view: 'notfound' }
}

export function pathOf(r) {
  if (r.view === 'entry') return '/'
  if (r.view === 'bm') return `/${r.daily}/bookmarks`
  if (r.view === 'day') return r.date ? `/${r.daily}/${r.date}` : `/${r.daily}`
  return '/'
}
