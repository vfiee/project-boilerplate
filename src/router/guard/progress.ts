import type { Router } from 'vue-router'

export function createProgressGuard(router: Router): void {
  router.beforeEach((_to, _from, next) => {
    window.NProgress?.start?.()
    next()
  })
  router.afterEach(() => {
    window.NProgress?.done?.()
  })
}
