import type { Market } from '../types.ts'

export const US_NAMES: Record<string, string> = { dji: '道瓊', spx: 'S&P 500', ndx: '那斯達克', sox: '費城半導體', tsm_adr: '台積電 ADR', txf_night: '台指期夜盤' }

export const usName = (id: string): string => (Object.hasOwn(US_NAMES, id) ? US_NAMES[id]! : id)
export const usDp = (id: string): number => (id === 'txf_night' ? 0 : 2)

export type Tone = 'up' | 'dn' | 'flat'
export interface View { text: string; tone: Tone }

const MISSING: View = { text: '–', tone: 'flat' }
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const toneOf = (n: number): Tone => (n > 0 ? 'up' : n < 0 ? 'dn' : 'flat')
const arrow = (n: number): string => (n > 0 ? '▲' : n < 0 ? '▼' : '－')

export function fmtNum(v: unknown, dp: number): string {
  const n = num(v)
  return n === null ? '–' : n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
}

export function chgView(v: unknown): View {
  const n = num(v)
  return n === null ? MISSING : { text: `${arrow(n)} ${Math.abs(n).toFixed(2)}%`, tone: toneOf(n) }
}

export function netView(v: unknown): View {
  const n = num(v)
  if (n === null) return MISSING
  const sign = n > 0 ? '+' : n < 0 ? '−' : ''
  return { text: `${arrow(n)} ${sign}${Math.abs(n).toFixed(1)}`, tone: toneOf(n) }
}

export function maxAbs(values: unknown[]): number {
  return Math.max(0, ...values.map(num).filter((n): n is number => n !== null).map(Math.abs))
}

export function barOf(v: unknown, max: number): { left: string; width: string } {
  const n = num(v)
  if (n === null || max <= 0) return { left: '50%', width: '0%' }
  const w = Math.min(50, (Math.abs(n) / max) * 50)
  return { left: `${n > 0 ? 50 : 50 - w}%`, width: `${w}%` }
}

export function instRows({ foreign, trust, dealer }: Market['tw']['inst']) {
  const max = maxAbs([foreign, trust, dealer])
  return ([['外資', foreign], ['投信', trust], ['自營商', dealer]] as const).map(([name, v]) => ({ name, view: netView(v), bar: barOf(v, max) }))
}
