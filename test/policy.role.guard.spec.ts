import { ExecutionContext, ForbiddenException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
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

describe("PolicyRoleGuard (multi-role OR semantics)", () => {
	const reflector = new Reflector()
	const guard = new PolicyRoleGuard(reflector)

	afterEach(() => {
		jest.restoreAllMocks()
	})

	it("allows when any user role matches required roles", async () => {
		jest.spyOn(reflector, "get").mockReturnValue([ENUM_POLICY_ROLE_TYPE.ADMIN])
		const ctx = createMockContext({
			user: { types: [ENUM_POLICY_ROLE_TYPE.USER, ENUM_POLICY_ROLE_TYPE.ADMIN] },
			__user: { roles: [] }
		})

		await expect(guard.canActivate(ctx)).resolves.toBe(true)
	})

	it("rejects when none of the user roles match", async () => {
		jest.spyOn(reflector, "get").mockReturnValue([ENUM_POLICY_ROLE_TYPE.ADMIN])
		const ctx = createMockContext({
			user: { types: [ENUM_POLICY_ROLE_TYPE.USER] },
			__user: { roles: [] }
		})

		await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException)
	})
})
