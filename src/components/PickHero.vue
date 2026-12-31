<script setup lang="ts">
import ItemActions from './ItemActions.vue'
import ItemSummary from './ItemSummary.vue'
import { dowOf } from '../text.ts'
import type { Item, MarkKind } from '../types.ts'

defineProps<{ name: string; date: string; count: number; unread: number; sample?: boolean; item?: Item; section: string; read: boolean; bm: boolean; to: string }>()
defineEmits<{ mark: [kind: MarkKind] }>()
</script>

<template>
  <section class="hero" :aria-label="item ? '今日一篇' : name">
    <article class="it hi" :id="item && `i-${item.id}`" tabindex="-1">
      <div class="tx">
        <p class="meta mono dim"><span>{{ date }} {{ dowOf(date) }}</span><span>{{ count }} 則・未讀 {{ unread }} 則</span><span v-if="sample" class="tag-sample">範例資料</span></p>
        <template v-if="item">
          <span class="lab mono">今日一篇・{{ section }}</span>
          <h1>{{ item.title }}</h1>
          <ItemActions :item="item" :read="read" :bm="bm" :to="to" @mark="$emit('mark', $event)" />
        </template>
        <h1 v-else>{{ name }}</h1>
      </div>
      <div v-if="item" class="tx">
        <ItemSummary class="s" :item="item" />
        <p v-if="item.counter" class="c"><b>反方　</b>{{ item.counter }}</p>
        <p v-if="item.risk" class="c"><b>風險　</b>{{ item.risk }}</p>
      </div>
    </article>
  </section>
</template>
