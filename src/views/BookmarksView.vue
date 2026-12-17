<script setup lang="ts">
import { computed, ref } from 'vue'
import ArchiveList from '../components/ArchiveList.vue'
import TechShell from '../components/TechShell.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { saveFailed, store } from '../store.ts'
import { dowOf, named, SHORT, SITE } from '../text.ts'
import type { BookmarksVm } from '../types.ts'

const vm = useVm()
const tick = ref(0)
const v = computed(() => (vm.value && 'bookmarks' in vm.value ? (vm.value as BookmarksVm) : null))
const failed = computed(() => vm.value !== null && !v.value && vm.value.rt.view !== 'notfound')
const bookmarks = computed(() => {
  void tick.value
  return v.value ? store.listBookmarks(v.value.dir) : []
})

function unmark(date: string, id: string) {
  if (!v.value) return
  if (!store.setMark(v.value.dir, date, id, 'bm', false)) saveFailed.value = true
  tick.value++
}
</script>

<template>
  <template v-if="vm">
    <NotFoundView v-if="vm.rt.view === 'notfound'" />
    <template v-else-if="failed">
      <header class="top"><b>{{ SITE }}</b></header>
      <p class="pn-empty note-pad">讀不到日報清單，請重新整理。</p>
    </template>
    <TechShell v-else-if="v" :d="v.d">
      <div class="card"><span class="lab mono">$ cat bookmarks.md</span><h1>收藏（{{ bookmarks.length }} 則）</h1></div>
      <div v-if="bookmarks.length" class="card">
        <article v-for="b in bookmarks" :key="`${b.date}-${b.id}`" class="it bm-it">
          <span class="dt">{{ b.date }} {{ dowOf(b.date) }}・{{ named(SHORT, b.section) }}</span>
          <h3><RouterLink :to="{ path: `/${v.d.id}/${b.date}`, hash: `#i-${b.id}` }">{{ b.title }}</RouterLink></h3>
          <div class="row"><button type="button" aria-pressed="true" @click="unmark(b.date, b.id)">[x] 已收藏</button></div>
        </article>
      </div>
      <p v-else class="empty">還沒有收藏。在每則下方按「[ ] 收藏」，會集中到這裡，跨日期都找得到。</p>
      <p v-if="v.daysErr" class="note">日期清單讀不到，收藏仍可使用。</p>
      <ArchiveList :daily="v.d.id" :days="v.days" />
    </TechShell>
  </template>
</template>
