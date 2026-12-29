import { GLOBAL_TABS } from '@/config'
import router from '@/router'
import { getStorage, setStorage } from '@/utils'
import { useEventListener } from '@vueuse/core'
import { filter, last, map } from 'lodash-es'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { useThemeStore } from '../theme'
import {
  extractTabsByAllRoutes,
  filterTabsById,
  findTabByRouteName,
  getAllTabs,
  getDefaultHomeTab,
  getFixedTabIds,
  getTabByRoute,
  isTabInTabs
} from './shared'
import type { AppTab } from './shared'

export type { AppTab }

export const useTabStore = defineStore('tab', () => {
  const themeStore = useThemeStore()

  const tabs = ref<AppTab[]>([])
  const homeTab = ref<AppTab | undefined>()
  const activeTabId = ref<string>('')
  const allTabs = computed<AppTab[]>(() => getAllTabs(tabs.value, homeTab.value))

  function initTabStore(currentRoute: RouteLocationNormalizedLoaded): void {
    const storageTabs = getStorage<AppTab[]>(GLOBAL_TABS)

    if (themeStore.tab.cache && storageTabs) {
      tabs.value = extractTabsByAllRoutes(router, storageTabs)
    }

    addTab(currentRoute)
  }

  function initHomeTab(): void {
    if (homeTab.value) return
    homeTab.value = getDefaultHomeTab()
  }

  function addTab(route: RouteLocationNormalizedLoaded, active = true): void {
    const tab = getTabByRoute(route)

    const isHomeTab = tab.id === homeTab.value?.id

    if (!isHomeTab && !isTabInTabs(tab.id, tabs.value)) {
      tabs.value.push(tab)
    }

    if (active) {
      setActiveTabId(tab.id)
    }
  }

  async function removeTab(tabId: string): Promise<void> {
    const isRemoveActiveTab = activeTabId.value === tabId
    const updatedTabs = filterTabsById(tabId, tabs.value)

    function update() {
      tabs.value = updatedTabs
    }

    if (!isRemoveActiveTab) {
      update()
      return
    }
    const activeTab = updatedTabs.at(-1) || homeTab.value

    if (activeTab) {
      await switchRouteByTab(activeTab)
      update()
    }
  }

  async function removeActiveTab(): Promise<void> {
    await removeTab(activeTabId.value)
  }

  async function removeTabByRouteName(routeName: string): Promise<void> {
    const tab = findTabByRouteName(routeName, tabs.value)
    if (!tab) return
    await removeTab(tab.id)
  }

  async function switchRouteByTab(tab: AppTab): Promise<void> {
    const fail = await router.push(tab.fullPath)
    if (!fail) {
      setActiveTabId(tab.id)
    }
  }

  async function clearTabs(excludes: string[] = []): Promise<void> {
    const remainTabIds = [...getFixedTabIds(tabs.value), ...excludes]
    const removeTabIds = map(tabs.value, 'id').filter(
      (id) => !remainTabIds.includes(id)
    )
    const isRemoveActiveTab = removeTabIds.includes(activeTabId.value)
    const updatedTabs = filter(
      tabs.value,
      (tab) => !removeTabIds.includes(tab.id)
    )

    const update = () => {
      tabs.value = updatedTabs
    }

    if (!isRemoveActiveTab) {
      update()
      return
    }
    const activeTab = last(updatedTabs) || homeTab.value
    if (activeTab) {
      await switchRouteByTab(activeTab)
    }
    update()
  }

  async function clearLeftTabs(tabId: string): Promise<void> {
    const tabIds = tabs.value.map((tab) => tab.id)
    const index = tabIds.indexOf(tabId)
    if (index === -1) return

    const excludes = tabIds.slice(index)
    await clearTabs(excludes)
  }

  async function clearRightTabs(tabId: string): Promise<void> {
    const isHomeTab = tabId === homeTab.value?.id
    if (isHomeTab) {
      await clearTabs()
      return
    }

    const tabIds = tabs.value.map((tab) => tab.id)
    const index = tabIds.indexOf(tabId)
    if (index === -1) return

    const excludes = tabIds.slice(0, index + 1)
    await clearTabs(excludes)
  }

  function setActiveTabId(id: string): void {
    activeTabId.value = id
  }

  function isTabRetain(tabId: string): boolean {
    if (tabId === homeTab.value?.id) return true

    const fixedTabIds = getFixedTabIds(tabs.value)

    return fixedTabIds.includes(tabId)
  }

  function cacheTabs(): void {
    if (!themeStore.tab.cache) return

    setStorage(GLOBAL_TABS, tabs.value)
  }

  useEventListener(window, 'beforeunload', () => {
    cacheTabs()
  })

  return {
    tabs: allTabs,
    homeTab,
    activeTabId,
    initTabStore,
    initHomeTab,
    addTab,
    removeTab,
    removeActiveTab,
    removeTabByRouteName,
    switchRouteByTab,
    clearTabs,
    clearLeftTabs,
    clearRightTabs,
    isTabRetain,
    setActiveTabId
  }
})
