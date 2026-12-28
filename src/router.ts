import { nextTick } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { loadedPath } from './composables/useVm.ts'

async function dataShownFor(path: string): Promise<void> {
  while (loadedPath.value !== path && router.currentRoute.value.path === path) await new Promise(requestAnimationFrame)
  await nextTick()
}

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: async (to, _from, saved) => {
    if (!saved) return to.hash ? false : { top: 0 }
    if (!to.meta.static) await dataShownFor(to.path)
    return saved
  },
  routes: [
    { path: '/', component: () => import('./views/EntryView.vue') },
    { path: '/:daily/bookmarks', component: () => import('./views/BookmarksView.vue') },
    { path: '/:daily/:date/:id', component: () => import('./views/ItemView.vue') },
    { path: '/:daily/:date?', component: () => import('./views/DayView.vue') },
    { path: '/:rest(.*)*', component: () => import('./views/NotFoundView.vue'), meta: { static: true } },
  ],
})
