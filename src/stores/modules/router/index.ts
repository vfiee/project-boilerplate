import router from "@/router"
import { authRoutes, createRoutes } from "@/router/modules"
import type { AppRouteConfig } from "@/router/modules"
import { useAuthStore } from "@/stores"
import { useToggle } from "@vueuse/core"
import { isEmpty } from "es-toolkit/compat"
import { defineStore } from "pinia"
import { computed, nextTick, ref, watch } from "vue"
import type { RouteRecordRaw } from "vue-router"
import {
	getBreadcrumbsByRoute,
	getGlobalMenusByRoutes,
	getSelectedMenuKeyPathByKey
} from "./share"
import type { AppMenu } from "./share"

function filterRoutesByRoles(
	routeList: AppRouteConfig[],
	userRoles: string[]
): AppRouteConfig[] {
	return routeList.reduce<AppRouteConfig[]>((acc, route) => {
		const requiredRoles = route.meta?.roles
		const allowed =
			!requiredRoles ||
			requiredRoles.length === 0 ||
			requiredRoles.some(role => userRoles.includes(role))
		if (!allowed) return acc

		if (route.children && !isEmpty(route.children)) {
			acc.push({
				...route,
				children: filterRoutesByRoles(route.children, userRoles)
			})
		} else {
			acc.push(route)
		}
		return acc
	}, [])
}

export const useRouterStore = defineStore("router", () => {
	const [isInitRoute, setIsInitRoute] = useToggle(false)
	const authStore = useAuthStore()

	// routes
	const routes = ref<RouteRecordRaw[]>([])
	function addRoutes(routeList: RouteRecordRaw[]): void {
		routeList.forEach(route => router.addRoute(route))
	}
	async function initRoutes(): Promise<void> {
		if (isInitRoute.value) return
		const createdRoutes = createRoutes()
		routes.value = createdRoutes
		addRoutes(createdRoutes)
		initCachedRoutes(authRoutes)
		initGlobalMenus(authRoutes)
		setIsInitRoute(true)
	}

	// cached routes
	const cachedRoutes = ref<string[]>([])
	const uncachedRoutes = ref<string[]>([])
	function initCachedRoutes(routeList: AppRouteConfig[]): void {
		const cacheNames: string[] = []
		const getCachedRouteNames = (list: AppRouteConfig[]): void => {
			list.forEach(route => {
				const { meta, name, children } = route || {}
				if (meta?.keepAlive && name) {
					cacheNames.push(String(name))
				}
				if (children && !isEmpty(children)) {
					getCachedRouteNames(children)
				}
			})
		}
		getCachedRouteNames(routeList)
		cachedRoutes.value = cacheNames
	}

	async function resetRouteCached(path?: string): Promise<void> {
		const routePath = path || router.currentRoute.value.path
		uncachedRoutes.value.push(routePath)
		await nextTick()
		uncachedRoutes.value = []
	}

	// menus
	const menus = ref<AppMenu[]>([])

	function initGlobalMenus(routeList: AppRouteConfig[]): void {
		const filtered = filterRoutesByRoles(routeList, authStore.roles)
		menus.value = getGlobalMenusByRoutes(filtered)
	}

	watch(
		() => authStore.roles,
		() => {
			if (isInitRoute.value) {
				initGlobalMenus(authRoutes)
			}
		}
	)

	function getSelectedMenuKeyPath(selectedRouteKey: string): string[] {
		return getSelectedMenuKeyPathByKey(selectedRouteKey, menus.value)
	}

	// breadcrumbs
	const breadcrumbs = computed<AppMenu[]>(() =>
		getBreadcrumbsByRoute(router.currentRoute.value, menus.value)
	)

	return {
		menus,
		routes,
		initRoutes,
		cachedRoutes,
		uncachedRoutes,
		resetRouteCached,
		breadcrumbs,
		getSelectedMenuKeyPath
	}
})
