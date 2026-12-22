<script setup lang="ts">
import { saveFailed } from '../store.ts'
import { SITE } from '../text.ts'
import type { Daily } from '../types.ts'

defineProps<{ d: Daily }>()
</script>

<template>
  <div class="tk" :class="{ fin: d.theme === 'finance' }">
    <div class="in">
      <nav aria-label="日報導覽">
        <RouterLink to="/">← {{ SITE }}</RouterLink>
        <RouterLink :to="`/${d.id}`" active-class="" :aria-current="$route.path.endsWith('/bookmarks') ? undefined : 'page'">{{ d.name }}</RouterLink>
        <RouterLink :to="`/${d.id}/bookmarks`" active-class="" :aria-current="$route.path.endsWith('/bookmarks') ? 'page' : undefined">收藏</RouterLink>
        <span v-if="saveFailed" class="note">這個瀏覽器無法儲存，已讀與收藏不會保留</span>
      </nav>
      <main id="main" tabindex="-1"><slot /></main>
    </div>
  </div>
</template>
