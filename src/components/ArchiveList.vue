<script setup lang="ts">
import { dowOf, md } from '../text.ts'
import type { DayEntry } from '../types.ts'

defineProps<{ daily: string; days: DayEntry[]; current?: string; plain?: boolean }>()
</script>

<template>
  <section v-if="days.length" class="arch" aria-labelledby="his">
    <h2 id="his">{{ plain ? '過去的日期' : '$ ls 過去的日期' }}</h2>
    <RouterLink v-for="x in days" :key="x.date" :to="`/${daily}/${x.date}`" :aria-current="x.date === current ? 'page' : undefined">
      {{ md(x.date) }} {{ dowOf(x.date) }}<span>{{ x.count }} 則</span>
    </RouterLink>
  </section>
</template>
