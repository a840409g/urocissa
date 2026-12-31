<script setup lang="ts">
import ItemActions from './ItemActions.vue'
import ItemSummary from './ItemSummary.vue'
import type { Item, MarkKind } from '../types.ts'

defineProps<{ item: Item; read: boolean; bm: boolean; to: string }>()
defineEmits<{ mark: [kind: MarkKind] }>()
</script>

<template>
  <article class="it rw" :class="{ done: read }" :id="`i-${item.id}`" tabindex="-1">
    <div class="tx">
      <h3>{{ item.title }}</h3>
      <ItemSummary class="s" :item="item" />
    </div>
    <div class="tx">
      <p v-if="item.counter" class="c"><b>反方　</b>{{ item.counter }}</p>
      <p v-if="item.risk" class="c"><b>風險　</b>{{ item.risk }}</p>
      <ItemActions :item="item" :read="read" :bm="bm" :to="to" @mark="$emit('mark', $event)" />
    </div>
  </article>
</template>
