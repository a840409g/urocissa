import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? false : { top: 0 }),
  routes: [
    { path: '/', component: () => import('./views/EntryView.vue') },
    { path: '/:daily/bookmarks', component: () => import('./views/BookmarksView.vue') },
    { path: '/:daily/:date/:id', component: () => import('./views/ItemView.vue') },
    { path: '/:daily/:date?', component: () => import('./views/DayView.vue') },
    { path: '/:rest(.*)*', component: () => import('./views/NotFoundView.vue') },
  ],
})
