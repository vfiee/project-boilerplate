import { createPinia, setActivePinia } from "pinia"
import { beforeEach, describe, expect, it } from "vitest"
import { usePermission } from "@/hooks/modules/permission"
import { useAuthStore } from "@/stores"

describe("usePermission", () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it("evaluates role checks correctly", () => {
		const authStore = useAuthStore()
		authStore.update({ roleType: "ADMIN", roles: ["ADMIN"] })

		const perm = usePermission()
		expect(perm.isAdmin.value).toBe(true)
		expect(perm.isSuperAdmin.value).toBe(false)
		expect(perm.hasRole("ADMIN")).toBe(true)
		expect(perm.hasRole("USER")).toBe(false)
		expect(perm.hasAnyRole(["USER", "ADMIN"])).toBe(true)
		expect(perm.hasAllRoles(["USER", "ADMIN"])).toBe(false)
		expect(perm.hasAnyRole([])).toBe(true)
	})

	it("treats SUPER_ADMIN as admin", () => {
		const authStore = useAuthStore()
		authStore.update({ roleType: "SUPER_ADMIN", roles: ["SUPER_ADMIN"] })

		const perm = usePermission()
		expect(perm.isSuperAdmin.value).toBe(true)
		expect(perm.isAdmin.value).toBe(true)
	})
})
