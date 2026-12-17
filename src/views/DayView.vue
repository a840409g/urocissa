<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ArchiveList from '../components/ArchiveList.vue'
import ItemCard from '../components/ItemCard.vue'
import TechShell from '../components/TechShell.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { saveFailed, store } from '../store.ts'
import { dowOf, md, named, SECTION_ORDER, SECTIONS } from '../text.ts'
import type { DayVm, Item, MarkKind } from '../types.ts'

const route = useRoute()
const vm = useVm()
const filter = ref('all')
const tick = ref(0)

const v = computed(() => (vm.value && 'd' in vm.value ? (vm.value as DayVm) : null))
const failed = computed(() => vm.value !== null && !v.value && vm.value.rt.view !== 'notfound')
const items = computed(() => v.value?.day?.items ?? [])
const marks = computed(() => {
  void tick.value
  return v.value?.date ? store.getMarks(v.value.dir, v.value.date) : { read: new Set<string>(), bm: new Set<string>() }
})
const pick = computed(() => items.value.find((i) => i.id === v.value?.day?.pick))
const present = computed(() => {
  const seen = new Set(items.value.map((i) => i.section))
  return [...SECTION_ORDER.filter((s) => seen.has(s)), ...[...seen].filter((s) => !SECTION_ORDER.includes(s))]
})
const active = computed(() => (present.value.includes(filter.value) ? filter.value : 'all'))
const shown = computed(() => present.value.filter((s) => active.value === 'all' || active.value === s))
const unread = computed(() => items.value.filter((i) => !marks.value.read.has(i.id)).length)
const listOf = (s: string): Item[] => items.value.filter((i) => i.section === s)
const label = (s: string) => named(SECTIONS, s)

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
  if (route.hash.startsWith('#i-')) document.getElementById(route.hash.slice(1))?.scrollIntoView()
})
</script>

<template>
  <template v-if="vm">
    <NotFoundView v-if="vm.rt.view === 'notfound'" />
    <template v-else-if="failed">
      <header class="top"><b>個人日報網</b></header>
      <p class="pn-empty note-pad">讀不到日報清單，請重新整理。</p>
    </template>
    <TechShell v-else-if="v" :d="v.d">
      <p v-if="v.err" class="empty">讀不到日報，請重新整理。</p>
      <div v-else-if="!v.days.length" class="card"><h1>$ cat today.md</h1><p class="empty">還沒有日報。每日排程寫入後會顯示在這裡。</p></div>
      <div v-else-if="v.missing" class="card"><h1>$ cat {{ v.missing }}.md</h1><p class="empty">沒有這一天的日報。平日才會產出，週末與假日沒有。</p></div>
      <template v-else-if="v.day && v.date">
        <p v-if="v.skipped?.length" class="note">{{ v.skipped.map(md).join('、') }} 的日報讀不到，目前顯示的是 {{ md(v.date) }}。</p>
        <header class="hd">
          <div class="card c1">
            <span class="lab mono">{{ v.date }} {{ dowOf(v.date) }}</span>
            <h1>$ cat {{ v.date }}.md</h1>
            <p class="sum mono dim">{{ items.length }} 則・未讀 {{ unread }} 則</p>
            <p v-if="v.day.sample"><span class="tag-sample">範例資料</span></p>
          </div>
          <section v-if="pick" class="card c2" aria-labelledby="pk">
            <span class="lab mono">今日一篇</span>
            <h2 id="pk" class="pk">{{ pick.title }}</h2>
            <p class="sum">{{ pick.summary }}</p>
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
            <ItemCard v-for="i in listOf(s)" :key="i.id" :item="i" :read="marks.read.has(i.id)" :bm="marks.bm.has(i.id)" @mark="toggle(i, $event)" />
          </section>
        </div>
      </template>
      <ArchiveList :daily="v.d.id" :days="v.days" :current="v.date" />
    </TechShell>
  </template>
</template>
