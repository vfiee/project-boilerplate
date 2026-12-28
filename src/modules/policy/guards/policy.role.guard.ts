import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { POLICY_ROLE_META_KEY } from "src/modules/policy/constants/policy.constant"
import { ENUM_POLICY_ROLE_TYPE } from "src/modules/policy/enums/policy.enum"
import { ENUM_POLICY_STATUS_CODE_ERROR } from "src/modules/policy/enums/policy.status-code.enum"
import { IRequestApp } from "src/common/request/interfaces/request.interface"
import { ENUM_AUTH_STATUS_CODE_ERROR } from "src/modules/auth/enums/auth.status-code.enum"

@Injectable()
export class PolicyRoleGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const requiredRoles =
			this.reflector.get<ENUM_POLICY_ROLE_TYPE[]>(
				POLICY_ROLE_META_KEY,
				context.getHandler()
			) || []

		const { __user, user } = context.switchToHttp().getRequest<IRequestApp>()
		if (!__user || !user) {
			throw new ForbiddenException({
				statusCode: ENUM_AUTH_STATUS_CODE_ERROR.JWT_ACCESS_TOKEN,
				message: "auth.error.accessTokenUnauthorized"
			})
		}

		const userRoleTypes: ENUM_POLICY_ROLE_TYPE[] =
			user.types && user.types.length > 0
				? user.types
				: (__user.roles ?? [])
						.filter(r => r?.isActive !== false)
						.map(r => r.type)

		if (userRoleTypes.includes(ENUM_POLICY_ROLE_TYPE.SUPER_ADMIN)) {
			return true
		} else if (requiredRoles.length === 0) {
			throw new ForbiddenException({
				statusCode: ENUM_POLICY_STATUS_CODE_ERROR.ROLE_PREDEFINED_NOT_FOUND,
				message: "policy.error.rolePredefinedNotFound"
			})
		} else if (!requiredRoles.some(r => userRoleTypes.includes(r))) {
			throw new ForbiddenException({
				statusCode: ENUM_POLICY_STATUS_CODE_ERROR.ROLE_FORBIDDEN,
				message: "policy.error.roleForbidden"
			})
		}

		return true
	}
}
