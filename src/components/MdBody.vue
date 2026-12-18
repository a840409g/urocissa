<script setup lang="ts">
import type { Block } from '../data/markdown.ts'
import MdInline from './MdInline.vue'

defineProps<{ blocks: Block[] }>()
</script>

<template>
  <div class="md">
    <template v-for="(b, k) in blocks" :key="k">
      <h2 v-if="b.t === 'h' && b.level === 2"><MdInline :nodes="b.inl" /></h2>
      <h3 v-else-if="b.t === 'h'"><MdInline :nodes="b.inl" /></h3>
      <ul v-else-if="b.t === 'ul'"><li v-for="(it, j) in b.items" :key="j"><MdInline :nodes="it" /></li></ul>
      <blockquote v-else-if="b.t === 'quote'"><MdInline :nodes="b.inl" /></blockquote>
      <div v-else-if="b.t === 'table'" class="tbl" tabindex="0" role="region" aria-label="表格，可左右捲動">
        <table>
          <thead><tr><th v-for="(c, j) in b.head" :key="j" scope="col"><MdInline :nodes="c" /></th></tr></thead>
          <tbody><tr v-for="(r, j) in b.rows" :key="j"><td v-for="(c, m) in r" :key="m"><MdInline :nodes="c" /></td></tr></tbody>
        </table>
      </div>
      <p v-else><MdInline :nodes="b.inl" /></p>
    </template>
  </div>
</template>
