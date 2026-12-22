<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ArchiveList from '../components/ArchiveList.vue'
import FailView from '../components/FailView.vue'
import ItemCard from '../components/ItemCard.vue'
import MarketStrip from '../components/MarketStrip.vue'
import TechShell from '../components/TechShell.vue'
import TwBoard from '../components/TwBoard.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { saveFailed, store } from '../store.ts'
import { dowOf, md, named, orderOf, sectionsOf } from '../text.ts'
import type { Item, MarkKind } from '../types.ts'

const route = useRoute()
const vm = useVm()
const filter = ref('all')
const tick = ref(0)

const v = computed(() => (vm.value?.kind === 'day' ? vm.value : null))
const items = computed(() => v.value?.day?.items ?? [])
const marks = computed(() => {
  void tick.value
  return v.value?.date ? store.getMarks(v.value.dir, v.value.date) : { read: new Set<string>(), bm: new Set<string>() }
})
const isFin = computed(() => v.value?.d.theme === 'finance')
const market = computed(() => (isFin.value ? (v.value?.day?.market ?? null) : null))
const order = computed(() => orderOf(v.value?.d.theme))
const pick = computed(() => items.value.find((i) => i.id === v.value?.day?.pick))
const present = computed(() => {
  const seen = new Set(items.value.map((i) => i.section))
  return [...order.value.filter((s) => seen.has(s)), ...[...seen].filter((s) => !order.value.includes(s))]
})
const active = computed(() => (present.value.includes(filter.value) ? filter.value : 'all'))
const shown = computed(() => present.value.filter((s) => active.value === 'all' || active.value === s))
const unread = computed(() => items.value.filter((i) => !marks.value.read.has(i.id)).length)
const listOf = (s: string): Item[] => items.value.filter((i) => i.section === s)
const label = (s: string) => named(sectionsOf(v.value?.d.theme), s)

function toggle(item: Item, kind: MarkKind) {
  const d = v.value
  if (!d?.date) return
  const on = !marks.value[kind].has(item.id)
  if (!store.setMark(d.dir, d.date, item.id, kind, on, { title: item.title, section: item.section })) saveFailed.value = true
  tick.value++
}

watch(() => route.path, () => { filter.value = 'all' })
watch(vm, async () => {
  await nextTick()
  if (!route.hash.startsWith('#i-')) return
  const target = document.getElementById(route.hash.slice(1))
  target?.scrollIntoView()
  target?.focus({ preventScroll: true })
})
</script>

<template>
  <template v-if="vm">
    <NotFoundView v-if="vm.kind === 'notfound'" />
    <FailView v-else-if="vm.kind !== 'day'" />
    <TechShell v-else-if="v" :d="v.d">
      <p v-if="v.err" class="empty">讀不到日報，請重新整理。</p>
      <div v-else-if="!v.days.length" class="card"><h1>{{ isFin ? v.d.name : '$ cat today.md' }}</h1><p class="empty">還沒有日報。每日排程寫入後會顯示在這裡。</p></div>
      <div v-else-if="v.missing" class="card"><h1>{{ isFin ? v.d.name : `$ cat ${v.missing}.md` }}</h1><p class="empty">沒有這一天的日報。平日才會產出，週末與假日沒有。</p></div>
      <template v-else-if="v.day && v.date">
        <p v-if="v.skipped?.length" class="note">{{ v.skipped.map(md).join('、') }} 的日報讀不到，目前顯示的是 {{ md(v.date) }}。</p>
        <MarketStrip v-if="market" :market="market" />
        <header class="hd">
          <div class="card c1">
            <span class="lab mono">{{ v.date }} {{ dowOf(v.date) }}</span>
            <h1>{{ isFin ? v.d.name : `$ cat ${v.date}.md` }}</h1>
            <p class="sum mono dim">{{ items.length }} 則・未讀 {{ unread }} 則</p>
            <p v-if="v.day.sample"><span class="tag-sample">範例資料</span></p>
          </div>
          <TwBoard v-if="market" :market="market" />
          <section v-if="pick" class="card c2" aria-labelledby="pk">
            <span class="lab mono">今日一篇</span>
            <h2 id="pk" class="pk">{{ pick.title }}</h2>
            <p class="sum">{{ pick.summary }}</p>
            <RouterLink v-if="isFin && pick.body" class="full pk-full" :to="`/${v.d.id}/${v.date}/${pick.id}`">讀全文 →</RouterLink>
          </section>
        </header>
        <section class="chips" aria-label="篩選分區">
          <span class="mono dim chips-label">只看</span>
          <button type="button" :aria-pressed="active === 'all'" @click="filter = 'all'">全部</button>
          <button v-for="s in present" :key="s" type="button" :aria-pressed="active === s" @click="filter = s">{{ label(s) }}</button>
        </section>
        <div class="wall">
          <section v-for="s in shown" :key="s" class="card sec">
            <h2>{{ label(s) }}<span v-if="s === 'radar'" class="wk">週一</span><span class="n">{{ listOf(s).length }} 則</span></h2>
            <ItemCard v-for="i in listOf(s)" :key="i.id" :item="i" :read="marks.read.has(i.id)" :bm="marks.bm.has(i.id)" :to="`/${v.d.id}/${v.date}/${i.id}`" @mark="toggle(i, $event)" />
          </section>
        </div>
      </template>
      <ArchiveList :daily="v.d.id" :days="v.days" :current="v.date" :plain="isFin" />
    </TechShell>
  </template>
</template>
