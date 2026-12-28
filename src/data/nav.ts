export type Dir = 1 | -1
export interface Scroll { dir: Dir; anchor: number }
export interface Peek { to: number; label: '上一份' | '下一份' | '回到'; back: boolean }

const TURN_PX = 24

export function trackDir(s: Scroll, y: number, max: number): Scroll {
  // iOS 回彈時 scrollY 會小於 0 或大於 max，不夾住會被當成反向滑動
  const at = Math.max(0, Math.min(y, max))
  if (at === 0) return { dir: 1, anchor: 0 }
  if ((at - s.anchor) * s.dir > 0) return { dir: s.dir, anchor: at }
  if (Math.abs(at - s.anchor) >= TURN_PX) return { dir: s.dir === 1 ? -1 : 1, anchor: at }
  return s
}

export function peekOf(current: number, count: number, dir: Dir): Peek {
  if (dir === -1 && current > 0) return { to: current - 1, label: '上一份', back: true }
  if (current >= count - 1) return { to: 0, label: '回到', back: true }
  return { to: current + 1, label: '下一份', back: false }
}
