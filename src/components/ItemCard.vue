<script setup lang="ts">
import { safeUrl } from '../data/safe-url.ts'
import type { Item, MarkKind } from '../types.ts'

defineProps<{ item: Item; read: boolean; bm: boolean; to?: string }>()
defineEmits<{ mark: [kind: MarkKind] }>()
</script>

<template>
  <article class="it" :class="{ done: read }" :id="`i-${item.id}`" tabindex="-1">
    <h3>{{ item.title }}</h3>
    <p class="s">{{ item.summary }}</p>
    <p v-if="item.counter" class="c"><b>反方　</b>{{ item.counter }}</p>
    <p v-if="item.risk" class="c"><b>風險　</b>{{ item.risk }}</p>
    <div class="row">
      <button type="button" :aria-pressed="bm" @click="$emit('mark', 'bm')">{{ bm ? '[x] 已收藏' : '[ ] 收藏' }}</button>
      <button type="button" :aria-pressed="read" @click="$emit('mark', 'read')">{{ read ? '[x] 已讀' : '[ ] 已讀' }}</button>
      <RouterLink v-if="item.body && to" class="full" :to="to">讀全文 →</RouterLink>
      <span class="src">出處 <a :href="safeUrl(item.url)" target="_blank" rel="noopener noreferrer">{{ item.source || '連結' }}</a></span>
    </div>
  </article>
</template>
