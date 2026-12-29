import { createPinia } from 'pinia'
import type { App } from 'vue'

export * from './modules/app'
export * from './modules/auth'
export * from './modules/menu'
export * from './modules/router'
export * from './modules/tab'
export * from './modules/theme'

export function setupStore(app: App): void {
  const store = createPinia()
  app.use(store)
}
