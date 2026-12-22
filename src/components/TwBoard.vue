<script setup lang="ts">
import { computed } from 'vue'
import { barOf, chgView, fmtNum, maxAbs, netView } from '../data/market.ts'
import type { Market } from '../types.ts'

const props = defineProps<{ market: Market }>()
const tw = computed(() => props.market.tw)
const chg = computed(() => chgView(tw.value.taiex.chg_pct))
const names = (xs: string[]) => (xs.length ? xs.join('、') : '–')
const turnover = computed(() => { const s = fmtNum(tw.value.turnover, 0); return s === '–' ? s : `${s} 億` })
const rows = computed(() => {
  const inst = tw.value.inst
  const max = maxAbs([inst.foreign, inst.trust, inst.dealer])
  return ([['外資', inst.foreign], ['投信', inst.trust], ['自營商', inst.dealer]] as const).map(([name, v]) => ({ name, net: netView(v), bar: barOf(v, max) }))
})
</script>

<template>
  <section class="card tw-board" aria-label="台股昨日盤勢">
    <div class="tw-l">
      <span class="lab">台股昨日　加權指數</span>
      <b class="num tw-idx">{{ fmtNum(tw.taiex.value, 2) }}</b>
      <span class="num tw-chg" :class="chg.tone">{{ chg.text }}</span>
      <dl class="tw-dl">
        <div><dt>成交量</dt><dd class="num">{{ turnover }}</dd></div>
        <div><dt>強勢類股</dt><dd>{{ names(tw.strong) }}</dd></div>
        <div><dt>弱勢類股</dt><dd>{{ names(tw.weak) }}</dd></div>
      </dl>
    </div>
    <div class="tw-r">
      <span class="lab">三大法人買賣超（億元）</span>
      <div v-for="r in rows" :key="r.name" class="inst">
        <span class="inst-n">{{ r.name }}</span>
        <div class="bar" aria-hidden="true"><i :class="r.net.tone" :style="r.bar" /></div>
        <b class="num inst-v" :class="r.net.tone">{{ r.net.text }}</b>
      </div>
    </div>
  </section>
</template>
