<script setup lang="ts">
import { computed } from 'vue'
import ItemSummary from './ItemSummary.vue'
import MarketFig from './MarketFig.vue'
import { dowOf, ENTRY_MAX, headlines, md, named, pickOf, shortOf } from '../text.ts'
import type { Panel } from '../types.ts'

const props = defineProps<{ panel: Panel }>()
const items = computed(() => props.panel.day?.items ?? [])
const pick = computed(() => pickOf(items.value, props.panel.day?.pick, props.panel.d.theme))
const list = computed(() => headlines(items.value, pick.value?.id, ENTRY_MAX, props.panel.d.theme))
const market = computed(() => props.panel.day?.market)
const rest = computed(() => !!pick.value && (list.value.shown.length > 0 || !!market.value))
const short = (section: string) => named(shortOf(props.panel.d.theme), section)
const empty = computed(() => (props.panel.err ? '讀不到日報，稍後重新整理看看。' : '還沒有日報。每日排程寫入後，這裡會列出當天的每一則。'))
</script>

<template>
  <RouterLink :to="`/${panel.d.id}`" class="bn" :class="`th-${panel.d.theme}`" :aria-labelledby="`${panel.d.id}-name ${panel.d.id}-tag`" :aria-describedby="rest ? `${panel.d.id}-body ${panel.d.id}-rest` : `${panel.d.id}-body`">
    <div class="bn-id">
      <div class="ico">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="panel.d.icon[0]" /><path :d="panel.d.icon[1]" /></svg>
      </div>
      <div>
        <span :id="`${panel.d.id}-name`" class="bn-name">{{ panel.d.name }}</span>
        <span class="lab mono">{{ panel.d.kicker ?? '' }}<template v-if="panel.day">　{{ items.length }} 則</template></span>
      </div>
      <span v-if="panel.day" class="bn-go mono">
        <span v-if="panel.day.sample" :id="`${panel.d.id}-tag`" class="tag-sample">範例資料</span>
        {{ md(panel.day.date) }} {{ dowOf(panel.day.date) }}　看全部 →
      </span>
    </div>
    <template v-if="pick">
      <div :id="`${panel.d.id}-body`" class="bn-pick">
        <span class="lab mono">{{ pick.id === panel.day?.pick ? '今日一篇・' : '' }}{{ short(pick.section) }}</span>
        <b class="bn-title">{{ pick.title }}</b>
        <ItemSummary class="bn-sum" :item="pick" />
        <MarketFig v-if="market" :market="market" part="us" />
        <p v-else-if="pick.counter || pick.risk" class="bn-con"><b>{{ pick.counter ? '反方' : '風險' }}　</b>{{ pick.counter || pick.risk }}</p>
      </div>
      <div v-if="rest" :id="`${panel.d.id}-rest`" class="bn-rest">
        <ul v-if="list.shown.length">
          <li v-for="i in list.shown" :key="i.id"><small class="lab mono">{{ short(i.section) }}</small>{{ i.title }}</li>
        </ul>
        <p v-if="list.rest" class="bn-more">還有 {{ list.rest }} 則</p>
        <MarketFig v-if="market" :market="market" part="tw" />
      </div>
    </template>
    <p v-else :id="`${panel.d.id}-body`" class="pn-empty">{{ empty }}</p>
  </RouterLink>
</template>
