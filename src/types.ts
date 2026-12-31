export type Route =
  | { view: 'entry' }
  | { view: 'notfound' }
  | { view: 'day'; daily: string; date: string | null }
  | { view: 'bm'; daily: string }
  | { view: 'item'; daily: string; date: string; id: string }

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

export interface Point { label: string; text: string }

export interface Item {
  id: string
  section: string
  title: string
  summary?: string
  points?: Point[]
  counter?: string
  risk?: string
  body?: boolean
  url?: string
  source?: string
}

export interface Quote { value: number | null; chg_pct: number | null }
export interface MarketCell extends Quote { id: string }
export interface Market {
  us: MarketCell[]
  tw: { taiex: Quote; turnover: number | null; inst: { foreign: number | null; trust: number | null; dealer: number | null }; strong: string[]; weak: string[] }
}

export interface Day {
  market?: Market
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

export interface Fail { kind: 'fail'; rt: Route; err: Error }
export interface EntryVm { kind: 'entry'; rt: Route; dailies: Daily[]; panels: Panel[] }
export interface NotFoundVm { kind: 'notfound'; rt: Route; dailies: Daily[] }
export interface BookmarksVm { kind: 'bm'; rt: Route; d: Daily; dir: string; days: DayEntry[]; daysErr: Error | null; bookmarks: Bookmark[] }
export interface DayVm {
  kind: 'day'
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
export interface ItemVm { kind: 'item'; rt: Route; d: Daily; date: string; day: Day | null; item: Item | null; body: string | null; err: Error | null }
export type Vm = Fail | EntryVm | NotFoundVm | BookmarksVm | DayVm | ItemVm
