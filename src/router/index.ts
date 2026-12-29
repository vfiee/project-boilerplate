import { createRouter, createWebHistory } from 'vue-router'
import type { App } from 'vue'
import { createRouterGuard } from './guard'
import { constantRoutes, createRoutes } from './modules'

export const router = createRouter({
  history: createWebHistory(),
  routes: createRoutes(constantRoutes)
})

export async function setupRouter(app: App): Promise<void> {
  app.use(router)
  createRouterGuard(router)
  await router.isReady()
}

export default router
