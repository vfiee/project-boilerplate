import { CONTEXT_HEADERS } from "@boilerplate/contracts"
import {
	IS_OPTIONAL_AUTH_KEY,
	IS_PUBLIC_KEY,
	REQUIRE_ADMIN_KEY
} from "@boilerplate/core"
import {
	CanActivate,
	ExecutionContext,
	Injectable,
	UnauthorizedException
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"

@Injectable()
export class MusicAuthGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const targets = [context.getHandler(), context.getClass()]
		const requireAdmin = this.reflector.getAllAndOverride<boolean>(
			REQUIRE_ADMIN_KEY,
			targets
		)
		const isPublic = this.reflector.getAllAndOverride<boolean>(
			IS_PUBLIC_KEY,
			targets
		)
		const isOptional = this.reflector.getAllAndOverride<boolean>(
			IS_OPTIONAL_AUTH_KEY,
			targets
		)

		const req = context.switchToHttp().getRequest()
		const rawUserId = req?.headers?.[CONTEXT_HEADERS.USER_ID]
		const userId = typeof rawUserId === "string" ? rawUserId.trim() : ""

		if (userId) {
			req.user = {
				userId,
				roles: String(req?.headers?.[CONTEXT_HEADERS.USER_ROLES] || "")
					.split(",")
					.map(r => r.trim())
					.filter(Boolean)
			}
			return true
		}

		// Defense in depth: admin endpoints can never be bypassed by @Public() / @OptionalAuth()
		if ((isPublic || isOptional) && !requireAdmin) {
			return true
		}

		throw new UnauthorizedException("未登录或登录已过期")
	}
}
