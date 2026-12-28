<script setup lang="ts">
import ItemActions from './ItemActions.vue'
import type { Item, MarkKind } from '../types.ts'

defineProps<{ item: Item; read: boolean; bm: boolean; to: string }>()
defineEmits<{ mark: [kind: MarkKind] }>()
</script>

<template>
  <article class="it" :class="{ done: read }" :id="`i-${item.id}`" tabindex="-1">
    <h3>{{ item.title }}</h3>
    <p class="s">{{ item.summary }}</p>
    <p v-if="item.counter" class="c"><b>反方　</b>{{ item.counter }}</p>
    <p v-if="item.risk" class="c"><b>風險　</b>{{ item.risk }}</p>
    <ItemActions :item="item" :read="read" :bm="bm" :to="to" @mark="$emit('mark', $event)" />
  </article>
</template>
