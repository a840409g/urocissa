export type Route =
  | { view: 'entry' }
  | { view: 'notfound' }
  | { view: 'day'; daily: string; date: string | null }
  | { view: 'bm'; daily: string }

export interface Daily {
  id: string
  name: string
  dir: string
  theme?: string
  kicker?: string
  schedule?: string
  icon: [string, string]
}

export interface DayEntry { date: string; count: number }

export interface Item {
  id: string
  section: string
  title: string
  summary?: string
  counter?: string
  url?: string
  source?: string
}

export interface Day {
  date: string
  title?: string
  pick?: string
  sample?: boolean
  items: Item[]
}

export interface Bookmark { date: string; id: string; title: string; section: string }
export interface Marks { read: Set<string>; bm: Set<string> }
export type MarkKind = keyof Marks

export interface Panel { d: Daily; days: DayEntry[]; day: Day | null; err: Error | null }

export interface Fail { rt: Route; err: Error }
export interface EntryVm { rt: Route; dailies: Daily[]; panels: Panel[] }
export interface NotFoundVm { rt: Route; dailies: Daily[] }
export interface BookmarksVm { rt: Route; d: Daily; dir: string; days: DayEntry[]; daysErr: Error | null; bookmarks: Bookmark[] }
export interface DayVm {
  rt: Route
  d: Daily
  dir: string
  days: DayEntry[]
  date?: string
  day?: Day | null
  err?: Error | null
  skipped?: string[]
  missing?: string
}
export type Vm = Fail | EntryVm | NotFoundVm | BookmarksVm | DayVm
