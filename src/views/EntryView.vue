<script setup lang="ts">
import { computed } from 'vue'
import PanelCard from '../components/PanelCard.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { dowOf, md, SITE } from '../text.ts'

const vm = useVm()
const entry = computed(() => (vm.value?.kind === 'entry' ? vm.value : null))
const latest = computed(() => entry.value?.panels.map((p) => p.day?.date).filter((d): d is string => !!d).sort().pop())
</script>

<template>
  <template v-if="vm">
    <template v-if="vm.kind === 'fail'">
      <header class="top"><b>{{ SITE }}</b></header>
      <p class="pn-empty note-pad">讀不到日報清單，請重新整理。</p>
    </template>
    <NotFoundView v-else-if="vm.kind === 'notfound'" />
    <template v-else-if="entry">
      <header class="top"><b>{{ SITE }}</b><span class="meta">{{ latest ? `${md(latest)} ${dowOf(latest)}` : '' }}</span></header>
      <div class="wrap">
        <main id="main" tabindex="-1" class="rail" :data-n="entry.panels.length" aria-label="日報列表">
          <PanelCard v-for="p in entry.panels" :key="p.d.id" :panel="p" />
        </main>
      </div>
    </template>
  </template>
</template>
