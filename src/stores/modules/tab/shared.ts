import router from '@/router'
import { filter, find, get, map } from 'lodash-es'
import type {
  RouteLocationNormalizedLoaded,
  RouteRecordNormalized,
  Router
} from 'vue-router'

export interface AppTab {
  id: string
  label?: string
  oldLabel?: string
  newLabel?: string
  icon?: string
  fullPath: string
  routeKey: string
  routePath: string
  fixedIndex?: number
}

export function extractTabsByAllRoutes(
  routerInstance: Router,
  tabs: AppTab[]
): AppTab[] {
  const routes = routerInstance.getRoutes()

  const routeNames = routes.map((route) => String(route.name ?? ''))

  return tabs.filter((tab) => routeNames.includes(tab.routeKey))
}

export function getTabIdByRoute(
  route: RouteLocationNormalizedLoaded | RouteRecordNormalized
): string {
  const { path, meta } = route
  const fullPath = 'fullPath' in route ? route.fullPath : path
  return meta.multipleTab ? fullPath : path
}

export function getTabByRoute(
  route: RouteLocationNormalizedLoaded | RouteRecordNormalized
): AppTab {
  const { name, path, meta } = route
  const fullPath = 'fullPath' in route ? route.fullPath : path
  const { title, fixedIndexInTab, icon } = meta

  return {
    icon,
    fullPath,
    label: title,
    routeKey: String(name ?? ''),
    routePath: path,
    id: getTabIdByRoute(route),
    fixedIndex: fixedIndexInTab
  }
}

export function isTabInTabs(tabId: string, tabs: AppTab[]): boolean {
  return tabs.some((tab) => tab.id === tabId)
}

export function filterTabsById(tabId: string, tabs: AppTab[]): AppTab[] {
  return tabs.filter((tab) => tab.id !== tabId)
}

export function findTabByRouteName(
  routeName: string,
  tabs: AppTab[]
): AppTab | undefined {
  const routes = router.getRoutes()
  const route = find(routes, { name: routeName })
  if (!route) return undefined
  const isMultipleTab = Boolean(get(route, 'meta.multipleTab'))
  const fullPath = 'fullPath' in route ? String(route.fullPath) : route.path

  return find(tabs, { id: isMultipleTab ? fullPath : route.path })
}

export function getFixedTabs(tabs: AppTab[]): AppTab[] {
  return filter(tabs, (tab) => tab.fixedIndex !== undefined)
}

export function getFixedTabIds(tabs: AppTab[]): string[] {
  return map(getFixedTabs(tabs), (tab) => tab.id)
}

export function getRouteByName(
  routeName: string
): RouteRecordNormalized | undefined {
  const routes = router.getRoutes()
  return find(routes, { name: routeName })
}

export function getDefaultHomeTab(homeRouteName = 'home'): AppTab | undefined {
  const routes = router.getRoutes()
  const homeRoute = routes.find((route) => route.name === homeRouteName)
  if (!homeRoute) return undefined
  return getTabByRoute(homeRoute)
}

function isFixedTab(tab: AppTab): tab is AppTab & { fixedIndex: number } {
  return tab.fixedIndex !== undefined && tab.fixedIndex !== null
}

function updateTabsLabel(tabs: AppTab[]): AppTab[] {
  return tabs.map((tab) => ({
    ...tab,
    label: tab.newLabel || tab.oldLabel || tab.label
  }))
}

export function getAllTabs(tabs: AppTab[], homeTab?: AppTab): AppTab[] {
  if (!homeTab) {
    return []
  }

  const filterHomeTabs = tabs.filter((tab) => tab.id !== homeTab.id)

  const fixedTabs = filterHomeTabs
    .filter(isFixedTab)
    .sort((a, b) => a.fixedIndex - b.fixedIndex)

  const remainTabs = filterHomeTabs.filter((tab) => !isFixedTab(tab))

  const allTabs = [homeTab, ...fixedTabs, ...remainTabs]

  return updateTabsLabel(allTabs)
}
