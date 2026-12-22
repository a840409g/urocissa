<script setup lang="ts">
import { computed } from 'vue'
import { bySection, dowOf, md, named, shortOf } from '../text.ts'
import type { Panel } from '../types.ts'

const props = defineProps<{ panel: Panel }>()
const rows = computed(() => (props.panel.day ? bySection(props.panel.day.items, props.panel.d.theme) : []))
const empty = computed(() => (props.panel.err ? '讀不到日報，稍後重新整理看看。' : '還沒有日報。每日排程寫入後，這裡會列出當天的每一則。'))
</script>

<template>
  <RouterLink :to="`/${panel.d.id}`" class="pn" :class="`th-${panel.d.theme}`" :aria-labelledby="`${panel.d.id}-name ${panel.d.id}-tag`" :aria-describedby="`${panel.d.id}-body`">
    <div class="pn-head">
      <div class="ico">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="panel.d.icon[0]" /><path :d="panel.d.icon[1]" /></svg>
      </div>
      <div>
        <span :id="`${panel.d.id}-name`" class="pn-name name">{{ panel.d.name }}</span>
        <span class="pn-kick">{{ panel.d.kicker ?? '' }}<template v-if="panel.day">　{{ rows.length }} 則</template></span>
        <span v-if="panel.day?.sample" :id="`${panel.d.id}-tag`" class="tag-sample">範例資料</span>
      </div>
    </div>
    <div :id="`${panel.d.id}-body`" class="pn-body">
      <span class="lab">今天有什麼</span>
      <ul v-if="rows.length">
        <li v-for="i in rows" :key="i.id"><small>{{ named(shortOf(panel.d.theme), i.section) }}　</small>{{ i.title }}</li>
      </ul>
      <p v-else class="pn-empty">{{ empty }}</p>
      <span v-if="panel.day" class="more">{{ md(panel.day.date) }} {{ dowOf(panel.day.date) }}　進入全部 {{ rows.length }} 則 →</span>
    </div>
  </RouterLink>
</template>
