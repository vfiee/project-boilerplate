import LayoutBase from '@/layouts/base/index.vue'
import LayoutBlank from '@/layouts/blank/index.vue'
import { cloneDeep, get, isEmpty, map } from 'lodash-es'
import type { RouteMeta, RouteRecordRaw } from 'vue-router'
import documentRoutes from './document'
import homeRoutes from './home'

export interface AppRouteConfig {
  path: string
  name?: string
  layout?: 'base' | 'blank'
  redirect?: string
  component?: string | RouteRecordRaw['component']
  props?: RouteRecordRaw['props']
  meta?: RouteMeta
  children?: AppRouteConfig[]
}

const views = import.meta.glob('../../views/**/*.vue')

export const authRoutes: AppRouteConfig[] = [...homeRoutes, ...documentRoutes]

export const constantRoutes: AppRouteConfig[] = [
  {
    path: '/',
    name: 'root',
    redirect: '/index',
    meta: {
      title: 'root'
    }
  },
  {
    path: '/login',
    layout: 'blank',
    name: 'login',
    component: 'login.index',
    meta: {
      title: '登录',
      needLogin: false
    }
  },
  {
    name: 'not-found',
    path: '/:pathMatch(.*)*',
    layout: 'base',
    component: 'exception.404.index',
    meta: {
      title: '404'
    }
  }
]

const layoutMap = {
  base: LayoutBase,
  blank: LayoutBlank
}

export function createRoutes(
  routes: AppRouteConfig[] = cloneDeep(authRoutes)
): RouteRecordRaw[] {
  return map(routes, (route): RouteRecordRaw => {
    const { layout, component, children, name } = route
    const getLayout = () => (layout ? layoutMap[layout] : undefined)
    const getComponent = () => {
      if (!component) return undefined
      if (typeof component !== 'string') return component
      const componentPath = [
        '../../views/',
        component.replaceAll('.', '/'),
        '.vue'
      ].join('')
      return get(views, componentPath)
    }

    const result: Record<string, unknown> = { ...route }

    if (children && !isEmpty(children)) {
      result.children = createRoutes(children)
    }
    if (layout) {
      result.component = getLayout()
      delete result.layout
      if (component) {
        delete result.name
        result.children = [
          {
            path: '',
            name,
            meta: route.meta,
            component: getComponent()
          }
        ]
      }
    } else if (component) {
      result.component = getComponent()
    }
    return result as unknown as RouteRecordRaw
  })
}
