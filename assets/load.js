const tryLoad = async (fn) => {
  try { return [await fn(), null] } catch (e) { return [null, e] }
}

const MAX_TRIES = 3

async function latestGood(store, dir, days) {
  const skipped = []
  let firstErr = null
  for (const { date } of days.slice(0, MAX_TRIES)) {
    const [day, err] = await tryLoad(() => store.getDay(dir, date))
    if (day) return { day, date, err: null, skipped }
    skipped.push(date)
    firstErr ??= err
  }
  return { day: null, date: days[0]?.date, err: firstErr, skipped }
}

async function loadPanel(store, d) {
  const [days, err] = await tryLoad(() => store.listDays(d.dir))
  if (err) return { d, days: [], day: null, err }
  const { day, err: dayErr } = await latestGood(store, d.dir, days)
  return { d, days, day, err: dayErr }
}

export async function load(store, rt) {
  const [dailies, err] = await tryLoad(() => store.listDailies())
  if (err) return { rt: { view: 'entry' }, err }
  if (rt.view === 'entry') return { rt, dailies, panels: await Promise.all(dailies.map((d) => loadPanel(store, d))) }
  if (rt.view === 'notfound') return { rt, dailies }
  const d = dailies.find((x) => x.id === rt.daily)
  if (!d || d.theme !== 'tech') return { rt: { view: 'notfound' }, dailies }
  const dir = d.dir
  const [days, daysErr] = await tryLoad(() => store.listDays(dir))
  if (rt.view === 'bm') return { rt, d, dir, days: days ?? [], daysErr, bookmarks: store.listBookmarks(dir) }
  if (daysErr) return { rt, d, dir, days: [], err: daysErr }
  if (!days.length) return { rt, d, dir, days }
  if (rt.date === null) return { rt, d, dir, days, ...(await latestGood(store, dir, days)) }
  if (!days.some((x) => x.date === rt.date)) return { rt, d, dir, days, missing: rt.date }
  const [day, dayErr] = await tryLoad(() => store.getDay(dir, rt.date))
  return { rt, d, dir, days, date: rt.date, day, err: dayErr }
}
