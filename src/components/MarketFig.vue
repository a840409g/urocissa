<script setup lang="ts">
import { computed } from 'vue'
import { barOf, chgView, fmtNum, maxAbs, netView, usName } from '../data/market.ts'
import type { Market } from '../types.ts'

const props = defineProps<{ market: Market; part: 'us' | 'tw' }>()
const taiex = computed(() => ({ value: fmtNum(props.market.tw.taiex.value, 2), chg: chgView(props.market.tw.taiex.chg_pct) }))
const rows = computed(() => {
  if (props.part === 'us') {
    const max = maxAbs(props.market.us.map((c) => c.chg_pct))
    return props.market.us.map((c) => ({ name: usName(c.id), view: chgView(c.chg_pct), bar: barOf(c.chg_pct, max) }))
  }
  const { foreign, trust, dealer } = props.market.tw.inst
  const max = maxAbs([foreign, trust, dealer])
  return ([['外資', foreign], ['投信', trust], ['自營商', dealer]] as const).map(([name, v]) => ({ name, view: netView(v), bar: barOf(v, max) }))
})
</script>

<template>
  <div class="fig">
    <p v-if="part === 'tw'" class="fig-big">加權指數 <b class="num">{{ taiex.value }}</b> <span class="num" :class="taiex.chg.tone">{{ taiex.chg.text }}</span></p>
    <span class="lab">{{ part === 'us' ? '美股與國際盤漲跌' : '三大法人買賣超（億元）' }}</span>
    <div v-for="r in rows" :key="r.name" class="fig-r">
      <span>{{ r.name }}</span>
      <div class="bar" aria-hidden="true"><i :class="r.view.tone" :style="r.bar" /></div>
      <span class="num" :class="r.view.tone">{{ r.view.text }}</span>
    </div>
  </div>
</template>
