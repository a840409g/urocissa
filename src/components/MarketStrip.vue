<script setup lang="ts">
import { computed } from 'vue'
import { chgView, fmtNum, usDp, usName } from '../data/market.ts'
import type { Market } from '../types.ts'

const props = defineProps<{ market: Market }>()
const cells = computed(() => props.market.us.map((c) => ({ id: c.id, name: usName(c.id), val: fmtNum(c.value, usDp(c.id)), chg: chgView(c.chg_pct) })))
</script>

<template>
  <section class="mk-strip" aria-label="美股與國際盤行情">
    <div v-for="c in cells" :key="c.id" class="mk-c">
      <span class="mk-n">{{ c.name }}</span>
      <b class="num">{{ c.val }}</b>
      <span class="num" :class="c.chg.tone">{{ c.chg.text }}</span>
    </div>
  </section>
</template>
