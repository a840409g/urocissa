<script setup lang="ts">
import { computed } from 'vue'
import PanelCard from '../components/PanelCard.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { dowOf, md, SITE } from '../text.ts'
import type { EntryVm } from '../types.ts'

const vm = useVm()
const failed = computed(() => vm.value !== null && 'err' in vm.value)
const entry = computed(() => (vm.value && 'panels' in vm.value ? (vm.value as EntryVm) : null))
const notFound = computed(() => vm.value?.rt.view === 'notfound')
const latest = computed(() => entry.value?.panels.map((p) => p.day?.date).filter((d): d is string => !!d).sort().pop())
</script>

<template>
  <template v-if="vm">
    <template v-if="failed">
      <header class="top"><b>{{ SITE }}</b></header>
      <p class="pn-empty note-pad">讀不到日報清單，請重新整理。</p>
    </template>
    <NotFoundView v-else-if="notFound" />
    <template v-else-if="entry">
      <header class="top"><b>{{ SITE }}</b><span class="meta">{{ latest ? `${md(latest)} ${dowOf(latest)}` : '' }}</span></header>
      <div class="wrap">
        <main class="rail" :data-n="entry.panels.length" aria-label="日報列表">
          <PanelCard v-for="p in entry.panels" :key="p.d.id" :panel="p" />
        </main>
      </div>
    </template>
  </template>
</template>
