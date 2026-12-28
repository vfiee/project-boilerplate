import { ExecutionContext, ForbiddenException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { afterEach, describe, expect, it, vi } from "vitest"
import { PolicyAbilityFactory } from "src/modules/policy/factories/policy.factory"
import { PolicyAbilityGuard } from "src/modules/policy/guards/policy.ability.guard"
import {
	ENUM_POLICY_ACTION,
	ENUM_POLICY_ROLE_TYPE,
	ENUM_POLICY_SUBJECT
} from "src/modules/policy/enums/policy.enum"

function createMockContext(request: Record<string, any>): ExecutionContext {
	return {
		getHandler: () => ({}),
		switchToHttp: () => ({
			getRequest: () => request
		})
	} as unknown as ExecutionContext
}

describe("PolicyAbilityGuard (multi-role, 100% coverage)", () => {
	const factory = new PolicyAbilityFactory()
	const reflector = new Reflector()
	const guard = new PolicyAbilityGuard(reflector, factory)

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("rejects when user or __user is missing", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([])
		await expect(guard.canActivate(createMockContext({}))).rejects.toThrow(
			ForbiddenException
		)
	})

	it("allows SUPER_ADMIN across any policy", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([
			{ subject: ENUM_POLICY_SUBJECT.USER, action: [ENUM_POLICY_ACTION.DELETE] }
		])
		const ctx = createMockContext({
			user: {
				types: [ENUM_POLICY_ROLE_TYPE.USER, ENUM_POLICY_ROLE_TYPE.SUPER_ADMIN]
			},
			__user: { roles: [] }
		})

		await expect(guard.canActivate(ctx)).resolves.toBe(true)
	})

	it("rejects when no policies are predefined", async () => {
		vi.spyOn(reflector, "get").mockReturnValue(undefined)
		const ctx = createMockContext({
			user: {},
			__user: {}
		})

		await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException)
	})

	it("merges permissions across multiple active roles (union)", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([
			{ subject: ENUM_POLICY_SUBJECT.USER, action: [ENUM_POLICY_ACTION.READ] },
			{ subject: ENUM_POLICY_SUBJECT.ROLE, action: [ENUM_POLICY_ACTION.UPDATE] }
		])
		const ctx = createMockContext({
			user: { types: [] },
			__user: {
				roles: [
					{
						type: ENUM_POLICY_ROLE_TYPE.USER,
						isActive: true,
						permissions: [
							{
								subject: ENUM_POLICY_SUBJECT.USER,
								action: [ENUM_POLICY_ACTION.READ]
							}
						]
					},
					{
						type: ENUM_POLICY_ROLE_TYPE.ADMIN,
						isActive: true
					}
				]
			}
		})

		await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException)

		const ctxOk = createMockContext({
			user: {
				types: [ENUM_POLICY_ROLE_TYPE.ADMIN, ENUM_POLICY_ROLE_TYPE.USER]
			},
			__user: {
				roles: [
					{
						type: ENUM_POLICY_ROLE_TYPE.USER,
						isActive: true,
						permissions: [
							{
								subject: ENUM_POLICY_SUBJECT.USER,
								action: [ENUM_POLICY_ACTION.READ]
							}
						]
					},
					{
						type: ENUM_POLICY_ROLE_TYPE.ADMIN,
						isActive: true,
						permissions: [
							{
								subject: ENUM_POLICY_SUBJECT.ROLE,
								action: [ENUM_POLICY_ACTION.UPDATE]
							}
						]
					}
				]
			}
		})
		await expect(guard.canActivate(ctxOk)).resolves.toBe(true)
	})

	it("rejects when combined roles lack required ability", async () => {
		vi.spyOn(reflector, "get").mockReturnValue([
			{ subject: ENUM_POLICY_SUBJECT.USER, action: [ENUM_POLICY_ACTION.DELETE] }
		])
		const ctx = createMockContext({
			user: { types: [ENUM_POLICY_ROLE_TYPE.USER] },
			__user: {
				roles: [
					{
						type: ENUM_POLICY_ROLE_TYPE.USER,
						isActive: true,
						permissions: [
							{
								subject: ENUM_POLICY_SUBJECT.USER,
								action: [ENUM_POLICY_ACTION.READ]
							}
						]
					},
					{
						type: ENUM_POLICY_ROLE_TYPE.ADMIN,
						isActive: false,
						permissions: [
							{
								subject: ENUM_POLICY_SUBJECT.USER,
								action: [ENUM_POLICY_ACTION.DELETE]
							}
						]
					}
				]
			}
		})

		await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException)
	})
})
