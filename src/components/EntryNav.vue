<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { peekOf, trackDir } from '../data/nav.ts'
import type { Dir, Scroll } from '../data/nav.ts'
import { pickOf } from '../text.ts'
import type { Panel } from '../types.ts'

const props = defineProps<{ panels: Panel[] }>()
const current = ref(0)
const dir = ref<Dir>(1)
const bannersFit = ref(true)
let scroll: Scroll = { dir: 1, anchor: 0 }
let heldUntilUserMoves = false

const peek = computed(() => peekOf(current.value, props.panels.length, dir.value))
const target = computed(() => props.panels[peek.value.to]!)
const headline = computed(() => (peek.value.label === '回到' ? '' : pickOf(target.value.day?.items ?? [], target.value.day?.pick, target.value.d.theme)?.title))
const banners = () => [...document.querySelectorAll<HTMLElement>('.bn')]

function sync() {
  const tops = banners().map((b) => b.getBoundingClientRect())
  const last = tops.at(-1)
  if (!last) return
  const y = window.scrollY
  bannersFit.value = last.bottom + y <= window.innerHeight
  if (heldUntilUserMoves) {
    scroll = { dir: dir.value, anchor: y }
    return
  }
  const max = document.documentElement.scrollHeight - window.innerHeight
  scroll = trackDir(scroll, y, max)
  dir.value = scroll.dir
  current.value = max > 0 && y >= max - 2 ? tops.length - 1 : Math.max(0, tops.findLastIndex((r) => r.top <= window.innerHeight * 0.4))
}

function jump(to: number) {
  dir.value = to < current.value ? -1 : 1
  heldUntilUserMoves = true
  current.value = to
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const banner = banners()[to]
  banner?.focus({ preventScroll: true })
  banner?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
}
const release = () => { heldUntilUserMoves = false }

const resized = new ResizeObserver(sync)
const RELEASE = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
onMounted(() => {
  sync()
  window.addEventListener('scroll', sync, { passive: true })
  window.addEventListener('resize', sync)
  for (const b of banners()) resized.observe(b)
  for (const e of RELEASE) window.addEventListener(e, release, { passive: true, capture: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', sync)
  window.removeEventListener('resize', sync)
  resized.disconnect()
  for (const e of RELEASE) window.removeEventListener(e, release, { capture: true })
})
</script>

<template>
  <nav v-if="panels.length > 1 && !bannersFit" class="fn" :class="{ many: panels.length > 3 }" aria-label="跳到日報">
    <div class="fn-bar">
      <button type="button" class="nx" :class="`th-${target.d.theme}`" @click="jump(peek.to)">
        <span :key="`${peek.label}${peek.to}`" class="nx-in" :class="{ up: peek.back }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="peek.back ? 'M12 20V5M6 11l6-6 6 6' : 'M12 4v15M6 13l6 6 6-6'" /></svg>
          <b>{{ peek.label }} {{ target.d.name }}</b>
          <span v-if="headline">{{ headline }}</span>
        </span>
      </button>
      <span class="jps">
        <button v-for="(p, i) in panels" :key="p.d.id" type="button" class="jp" :class="`th-${p.d.theme}`" :aria-label="p.d.name" :aria-current="i === current ? 'true' : undefined" @click="jump(i)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="p.d.icon[0]" /><path :d="p.d.icon[1]" /></svg>
          <span class="jp-name"><span>{{ p.d.name }}</span></span>
        </button>
      </span>
    </div>
  </nav>
</template>
