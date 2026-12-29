import { computed } from 'vue'
import { useRoute } from 'vue-router'

export function useMenu() {
  const route = useRoute()

  const selectedKey = computed<string>(() => {
    const { hideInMenu, activeMenu } = route.meta
    const name = String(route.name ?? '')

    return (hideInMenu ? activeMenu : name) || name
  })

  return {
    selectedKey
  }
}
