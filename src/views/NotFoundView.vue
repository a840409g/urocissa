<script setup lang="ts">
import { SITE } from '../text.ts'
</script>

<template>
  <header class="top"><b>{{ SITE }}</b></header>
  <main id="main" tabindex="-1"><p class="pn-empty note-pad">找不到這一頁。<RouterLink to="/">回{{ SITE }}</RouterLink></p></main>
</template>
