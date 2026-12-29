import { Icon } from '@iconify/vue'
import { h } from 'vue'
import type { VNode } from 'vue'
import type { RouteLocationNormalizedLoaded, RouteRecordName } from 'vue-router'
import type { AppRouteConfig } from '@/router/modules'

export interface AppMenu {
  title?: string
  label?: string
  icon: () => VNode
  key: string
  routeKey: string
  routePath: string
  children?: AppMenu[]
}

export function getGlobalMenusByRoutes(routes: AppRouteConfig[]): AppMenu[] {
  const menus: AppMenu[] = []

  routes.forEach((route) => {
    if (!route.meta?.hideInMenu) {
      const menu = getGlobalMenuByBaseRoute(route)
      if (route.children?.some((child) => !child.meta?.hideInMenu)) {
        menu.children = getGlobalMenusByRoutes(route.children)
      }
      menus.push(menu)
    }
  })

  return menus
}

function getGlobalMenuByBaseRoute(route: AppRouteConfig): AppMenu {
  const { name, path } = route
  const { label, title, icon, iconFontSize } = route.meta ?? {}
  const size = iconFontSize || 20
  const key = String(name ?? path)
  return {
    title,
    label: label || title,
    icon: () => h(Icon, { icon: icon ?? '', width: size, height: size }),
    key,
    routeKey: key,
    routePath: path
  }
}

export function getBreadcrumbsByRoute(
  route: RouteLocationNormalizedLoaded,
  menus: AppMenu[]
): AppMenu[] {
  const menuKey: RouteRecordName | null | undefined = route.name

  for (const menu of menus) {
    if (menu.key === String(menuKey ?? '')) {
      return [menu]
    }

    if (menu.children?.length) {
      const result = getBreadcrumbsByRoute(route, menu.children)
      if (result.length > 0) {
        return [menu, ...result]
      }
    }
  }

  return []
}

export function getSelectedMenuKeyPathByKey(
  selectedKey: string,
  menus: AppMenu[]
): string[] {
  const keyPath: string[] = []

  menus.some((menu) => {
    const path = findMenuPath(selectedKey, menu)

    const find = Boolean(path?.length)

    if (find && path) {
      keyPath.push(...path)
    }

    return find
  })

  return keyPath
}

function findMenuPath(targetKey: string, menu: AppMenu): string[] | null {
  const path: string[] = []

  function dfs(item: AppMenu): boolean {
    path.push(item.key)
    if (item.key === targetKey) {
      return true
    }
    if (item.children) {
      for (const child of item.children) {
        if (dfs(child)) {
          return true
        }
      }
    }
    path.pop()
    return false
  }
  if (dfs(menu)) {
    return path
  }
  return null
}
