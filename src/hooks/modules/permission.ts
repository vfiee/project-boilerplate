import { useAuthStore } from "@/stores"
import { computed } from "vue"

/**
 * 权限判断 hook：基于当前登录用户角色统一控制菜单/按钮显隐
 */
export function usePermission() {
	const authStore = useAuthStore()

	const roles = computed(() => authStore.roles)
	const isSuperAdmin = computed(() => roles.value.includes("SUPER_ADMIN"))
	const isAdmin = computed(
		() => isSuperAdmin.value || roles.value.includes("ADMIN")
	)

	function hasRole(role: string): boolean {
		return roles.value.includes(role)
	}

	function hasAnyRole(requiredRoles?: string[]): boolean {
		if (!requiredRoles || requiredRoles.length === 0) return true
		return requiredRoles.some(role => roles.value.includes(role))
	}

	function hasAllRoles(requiredRoles?: string[]): boolean {
		if (!requiredRoles || requiredRoles.length === 0) return true
		return requiredRoles.every(role => roles.value.includes(role))
	}

	return {
		roles,
		isSuperAdmin,
		isAdmin,
		hasRole,
		hasAnyRole,
		hasAllRoles
	}
}
