import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { IRequestApp } from "src/common/request/interfaces/request.interface"
import { ENUM_POLICY_STATUS_CODE_ERROR } from "src/modules/policy/enums/policy.status-code.enum"
import { PolicyAbilityFactory } from "src/modules/policy/factories/policy.factory"
import { IPolicyAbility } from "src/modules/policy/interfaces/policy.interface"
import { POLICY_ABILITY_META_KEY } from "src/modules/policy/constants/policy.constant"
import { ENUM_POLICY_ROLE_TYPE } from "src/modules/policy/enums/policy.enum"
import { ENUM_AUTH_STATUS_CODE_ERROR } from "src/modules/auth/enums/auth.status-code.enum"

@Injectable()
export class PolicyAbilityGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly policyAbilityFactory: PolicyAbilityFactory
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const policies =
			this.reflector.get<IPolicyAbility[]>(
				POLICY_ABILITY_META_KEY,
				context.getHandler()
			) || []

		const { __user, user } = context.switchToHttp().getRequest<IRequestApp>()

		if (!__user || !user) {
			throw new ForbiddenException({
				statusCode: ENUM_AUTH_STATUS_CODE_ERROR.JWT_ACCESS_TOKEN,
				message: "auth.error.accessTokenUnauthorized"
			})
		}

		const { types = [] } = user
		const activeRoles = (__user.roles ?? []).filter(r => r?.isActive !== false)
		const roleTypes =
			types.length > 0 ? types : activeRoles.map(r => r.type)

		if (roleTypes.includes(ENUM_POLICY_ROLE_TYPE.SUPER_ADMIN)) {
			return true
		} else if (policies.length === 0) {
			throw new ForbiddenException({
				statusCode: ENUM_POLICY_STATUS_CODE_ERROR.ABILITY_PREDEFINED_NOT_FOUND,
				message: "policy.error.abilityPredefinedNotFound"
			})
		}

		// Merge permissions from all active roles (union semantics)
		const mergedPermissions = activeRoles.flatMap(r => r.permissions ?? [])

		const userAbilities =
			this.policyAbilityFactory.createForUser(mergedPermissions)
		const policyHandler = this.policyAbilityFactory.handlerAbilities(
			userAbilities,
			policies
		)
		if (!policyHandler) {
			throw new ForbiddenException({
				statusCode: ENUM_POLICY_STATUS_CODE_ERROR.ABILITY_FORBIDDEN,
				message: "policy.error.abilityForbidden"
			})
		}

		return true
	}
}
