<script setup lang="ts">
import { computed } from 'vue'
import FailView from '../components/FailView.vue'
import ItemSummary from '../components/ItemSummary.vue'
import MdBody from '../components/MdBody.vue'
import TechShell from '../components/TechShell.vue'
import NotFoundView from './NotFoundView.vue'
import { useVm } from '../composables/useVm.ts'
import { parseMarkdown } from '../data/markdown.ts'
import { safeUrl } from '../data/safe-url.ts'
import { dowOf, md, named, sectionsOf } from '../text.ts'

const vm = useVm()
const v = computed(() => (vm.value?.kind === 'item' ? vm.value : null))
const blocks = computed(() => (v.value?.body ? parseMarkdown(v.value.body) : []))
</script>

<template>
  <template v-if="vm">
    <NotFoundView v-if="vm.kind === 'notfound'" />
    <FailView v-else-if="vm.kind !== 'item'" />
    <TechShell v-else-if="v" :d="v.d">
      <p v-if="!v.item" class="empty">讀不到這一則，請重新整理。</p>
      <article v-else class="card art">
        <span class="lab mono">{{ v.date }} {{ dowOf(v.date) }}・{{ named(sectionsOf(v.d.theme), v.item.section) }}</span>
        <h1>{{ v.item.title }}</h1>
        <p class="mono dim art-meta">
          <span>出處 <a :href="safeUrl(v.item.url)" target="_blank" rel="noopener noreferrer">{{ v.item.source || '連結' }}</a></span>
          <RouterLink :to="`/${v.d.id}/${v.date}#i-${v.item.id}`">← 回 {{ md(v.date) }} 日報</RouterLink>
          <span v-if="v.day?.sample" class="tag-sample">範例資料</span>
        </p>
        <ItemSummary v-if="!v.item.points || !v.body" class="art-sum" :item="v.item" />
        <p v-if="v.err" class="empty">讀不到全文，請重新整理，或直接看上方的原文連結。</p>
        <p v-else-if="!v.item.body" class="empty">這一則沒有全文整理，請看上方的原文連結。</p>
        <MdBody v-else :blocks="blocks" />
      </article>
    </TechShell>
  </template>
</template>
