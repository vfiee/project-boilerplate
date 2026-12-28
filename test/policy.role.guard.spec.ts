import { ExecutionContext, ForbiddenException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { afterEach, describe, expect, it, vi } from "vitest"
import { PolicyRoleGuard } from "src/modules/policy/guards/policy.role.guard"
import { ENUM_POLICY_ROLE_TYPE } from "src/modules/policy/enums/policy.enum"

function createMockContext(request: Record<string, any>): ExecutionContext {
	return {
		getHandler: () => ({}),
		switchToHttp: () => ({
			getRequest: () => request
		})
	} as unknown as ExecutionContext
}

describe("PolicyRoleGuard (multi-role OR semantics, 100% coverage)", () => {
	const reflector = new Reflector()
	const guard = new PolicyRoleGuard(reflector)

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("rejects when user or __user is missing", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([])
		await expect(guard.canActivate(createMockContext({}))).rejects.toThrow(
			ForbiddenException
		)
	})

	it("allows SUPER_ADMIN regardless of required roles", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([ENUM_POLICY_ROLE_TYPE.ADMIN])
		const ctx = createMockContext({
			user: { types: [ENUM_POLICY_ROLE_TYPE.SUPER_ADMIN] },
			__user: { roles: [] }
		})

		await expect(guard.canActivate(ctx)).resolves.toBe(true)
	})

	it("rejects when required roles are empty", async () => {
		vi.spyOn(reflector, "get").mockReturnValue(undefined)
		const ctx = createMockContext({
			user: {},
			__user: {}
		})

		await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException)
	})

	it("allows when any active __user role matches required roles", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([ENUM_POLICY_ROLE_TYPE.ADMIN])
		const ctx = createMockContext({
			user: { types: [] },
			__user: {
				roles: [
					{ type: ENUM_POLICY_ROLE_TYPE.USER, isActive: false },
					{ type: ENUM_POLICY_ROLE_TYPE.ADMIN, isActive: true }
				]
			}
		})

		await expect(guard.canActivate(ctx)).resolves.toBe(true)
	})

	it("rejects when none of the user roles match", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([ENUM_POLICY_ROLE_TYPE.ADMIN])
		const ctx = createMockContext({
			user: { types: [ENUM_POLICY_ROLE_TYPE.USER] },
			__user: { roles: [] }
		})

		await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException)
	})
})
