import { CONTEXT_HEADERS } from "@boilerplate/contracts"
import {
	CanActivate,
	ExecutionContext,
	Global,
	Injectable,
	Module,
	UnauthorizedException
} from "@nestjs/common"
import { APP_GUARD, Reflector } from "@nestjs/core"
import {
	IS_OPTIONAL_AUTH_KEY,
	IS_PUBLIC_KEY,
	REQUIRE_ADMIN_KEY
} from "./auth.decorator"

/**
 * Default-deny guard for microservices behind the API Gateway.
 * Reads trusted `x-user-id` and `x-user-roles` headers injected by Gateway.
 * Endpoints require login unless decorated with `@Public()` or `@OptionalAuth()`.
 * Admin endpoints (`@RequireAdmin()`) can never be bypassed.
 */
@Injectable()
export class GatewayAuthGuard implements CanActivate {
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

		if ((isPublic || isOptional) && !requireAdmin) {
			return true
		}

		throw new UnauthorizedException("未登录或登录已过期")
	}
}

/**
 * Global default-deny auth module for microservices.
 */
@Global()
@Module({
	providers: [
		GatewayAuthGuard,
		{
			provide: APP_GUARD,
			useClass: GatewayAuthGuard
		}
	],
	exports: [GatewayAuthGuard]
})
export class GatewayAuthModule {}
