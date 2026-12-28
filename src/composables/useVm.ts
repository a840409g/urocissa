import { nextTick, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { load } from '../data/load.ts'
import { parseRoute, pathOf } from '../route.ts'
import { store } from '../store.ts'
import { SITE } from '../text.ts'
import type { Vm } from '../types.ts'

function titleOf(vm: Vm): string {
  if (vm.kind === 'day') return `${vm.d.name}${vm.date ? ' ' + vm.date : ''}・${SITE}`
  if (vm.kind === 'item') return `${vm.item?.title ?? vm.d.name}・${SITE}`
  if (vm.kind === 'bm') return `${vm.d.name}收藏・${SITE}`
  return SITE
}

let booted = false
export const loadedPath = shallowRef<string | null>(null)

export function useVm() {
  const route = useRoute()
  const router = useRouter()
  const vm = shallowRef<Vm | null>(null)
  let settled: string | null = null

  watch(() => route.path, async (path, _old, onCleanup) => {
    if (path === settled) { settled = null; loadedPath.value = path; return }
    loadedPath.value = null
    let stale = false
    onCleanup(() => { stale = true })
    const rt = parseRoute(path)
    let next: Vm
    try {
      next = await load(store, rt)
    } catch (e) {
      console.error(e)
      next = { kind: 'fail', rt: { view: 'entry' }, err: e as Error }
    }
    if (stale) return
    vm.value = next
    loadedPath.value = path
    document.title = titleOf(next)
    document.body.dataset.view = next.kind === 'day' || next.kind === 'bm' || next.kind === 'item' ? (next.d.theme ?? 'tech') : 'entry'
    if (booted && !route.hash) nextTick(() => document.getElementById('main')?.focus({ preventScroll: true }))
    booted = true
    if (rt.view === 'day' && rt.date === null && next.kind === 'day' && next.day && next.date && next.skipped?.length) {
      const target = pathOf({ view: 'day', daily: rt.daily, date: next.date })
      settled = target
      const failure = await router.replace(target)
      if (failure) settled = null
    }
  }, { immediate: true })

  return vm
}
