<script setup lang="ts">
import { computed } from 'vue'
import EntryNav from '../components/EntryNav.vue'
import PanelCard from '../components/PanelCard.vue'
import FailView from '../components/FailView.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { dowOf, md, SITE } from '../text.ts'

const vm = useVm()
const entry = computed(() => (vm.value?.kind === 'entry' ? vm.value : null))
const latest = computed(() => entry.value?.panels.map((p) => p.day?.date).filter((d): d is string => !!d).sort().pop())
</script>

<template>
  <template v-if="vm">
    <FailView v-if="vm.kind === 'fail'" />
    <NotFoundView v-else-if="vm.kind === 'notfound'" />
    <template v-else-if="entry">
      <header class="top"><b>{{ SITE }}</b><span class="meta">{{ latest ? `${md(latest)} ${dowOf(latest)}` : '' }}</span></header>
      <div class="wrap">
        <EntryNav :panels="entry.panels" />
        <main id="main" tabindex="-1" aria-label="日報列表">
          <PanelCard v-for="p in entry.panels" :key="p.d.id" :panel="p" />
        </main>
      </div>
    </template>
  </template>
</template>
