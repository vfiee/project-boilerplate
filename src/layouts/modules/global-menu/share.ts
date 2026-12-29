import type { AppMenu } from "@/stores/modules/router/share"
import type { MenuInfo } from "ant-design-vue/es/menu/src/interface"
import { computed } from "vue"
import { useRoute, useRouter } from "vue-router"

export function useMenu() {
	const route = useRoute()
	const router = useRouter()

	const selectedKey = computed<string>(() => {
		const { hideInMenu, activeMenu } = route.meta
		const name = String(route.name ?? "")

		return (hideInMenu ? activeMenu : name) || name
	})

	function handleClickMenu(menuInfo: MenuInfo): void {
		const origin = menuInfo.item.originItemValue as AppMenu | undefined
		if (origin?.routePath) {
			router.push(origin.routePath)
		}
	}

	return {
		selectedKey,
		handleClickMenu
	}
}
