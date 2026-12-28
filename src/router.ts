import { createRouter, createWebHistory } from 'vue-router'

// 頁面先掛上、資料後到；資料到之前頁面沒有高度，太早還原會停在最上面
async function contentReady(): Promise<void> {
  for (const until = performance.now() + 3000; performance.now() < until;) {
    if (document.getElementById('main')) return
    await new Promise(requestAnimationFrame)
  }
}

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: async (to, _from, saved) => {
    if (!saved) return to.hash ? false : { top: 0 }
    await contentReady()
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
