import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AppMenu } from '../router/share'

export const useMenu = defineStore('menu', () => {
  const menus = ref<AppMenu[]>([])

  const initMenuStore = (menuList: AppMenu[]): void => {
    menus.value = menuList
  }

  return {
    menus,
    initMenuStore
  }
})
