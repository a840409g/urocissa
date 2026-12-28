import { createRouter, createWebHistory } from 'vue-router'

async function loadedViewMounted(): Promise<void> {
  for (const until = performance.now() + 3000; performance.now() < until;) {
    if (document.getElementById('main')) return
    await new Promise(requestAnimationFrame)
  }
}

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: async (to, _from, saved) => {
    if (!saved) return to.hash ? false : { top: 0 }
    await loadedViewMounted()
    return router.currentRoute.value.fullPath === to.fullPath ? saved : false
  },
  routes: [
    { path: '/', component: () => import('./views/EntryView.vue') },
    { path: '/:daily/bookmarks', component: () => import('./views/BookmarksView.vue') },
    { path: '/:daily/:date/:id', component: () => import('./views/ItemView.vue') },
    { path: '/:daily/:date?', component: () => import('./views/DayView.vue') },
    { path: '/:rest(.*)*', component: () => import('./views/NotFoundView.vue') },
  ],
})
