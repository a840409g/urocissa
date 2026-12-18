import { ref } from 'vue'
import { createStore } from './data/store.ts'

export const store = createStore()
export const saveFailed = ref(!store.persistent)
