<script setup lang="ts">
import { safeUrl } from '../data/safe-url.ts'
import type { Inline } from '../data/markdown.ts'

defineProps<{ nodes: Inline[] }>()
</script>

<template>
  <template v-for="(n, k) in nodes" :key="k">
    <b v-if="n.t === 'b'">{{ n.v }}</b>
    <code v-else-if="n.t === 'code'">{{ n.v }}</code>
    <a v-else-if="n.t === 'a'" :href="safeUrl(n.href)" target="_blank" rel="noopener noreferrer">{{ n.v }}</a>
    <template v-else>{{ n.v }}</template>
  </template>
</template>
