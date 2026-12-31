<script setup lang="ts">
import type { Item } from '../types.ts'

defineProps<{ item: Item }>()
</script>

<template>
  <ul v-if="item.points" class="pts" role="list">
    <li v-for="(p, k) in item.points" :key="k"><b>{{ p.label }}：</b>{{ p.text }}</li>
  </ul>
  <p v-else-if="item.summary">{{ item.summary }}</p>
</template>
