import { shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { load } from '../data/load.ts'
import { parseRoute, pathOf } from '../route.ts'
import { store } from '../store.ts'
import { SITE } from '../text.ts'
import type { DayVm, Vm } from '../types.ts'

function titleOf(vm: Vm): string {
  const name = 'd' in vm ? vm.d.name : ''
  if (vm.rt.view === 'day' && name) return `${name}${(vm as DayVm).date ? ' ' + (vm as DayVm).date : ''}・${SITE}`
  if (vm.rt.view === 'bm' && name) return `${name}收藏・${SITE}`
  return SITE
}

export function useVm() {
  const route = useRoute()
  const router = useRouter()
  const vm = shallowRef<Vm | null>(null)
  let token = 0
  let settled: string | null = null

  watch(() => route.path, async (path) => {
    if (path === settled) { settled = null; return }
    const t = ++token
    const rt = parseRoute(path)
    let next: Vm
    try {
      next = await load(store, rt)
    } catch (e) {
      console.error(e)
      next = { rt: { view: 'entry' }, err: e as Error }
    }
    if (t !== token) return
    vm.value = next
    document.title = titleOf(next)
    document.body.dataset.view = next.rt.view === 'day' || next.rt.view === 'bm' ? 'tech' : 'entry'
    const day = next as DayVm
    if (rt.view === 'day' && rt.date === null && day.day && day.date && day.skipped?.length) {
      settled = pathOf({ view: 'day', daily: rt.daily, date: day.date })
      await router.replace(settled)
    }
  }, { immediate: true })

  return vm
}
