import { setDocumentTitle } from '@/utils'
import type { Router } from 'vue-router'

export function createDocumentTitleGuard(router: Router): void {
  router.beforeEach((to, _from, next) => {
    setDocumentTitle(to.meta?.title)
    next()
  })
}
