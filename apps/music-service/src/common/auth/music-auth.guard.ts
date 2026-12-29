import { CONTEXT_HEADERS } from "@boilerplate/contracts"
import {
	CanActivate,
	ExecutionContext,
	Injectable,
	UnauthorizedException
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import {
	MUSIC_IS_PUBLIC_KEY,
	MUSIC_REQUIRE_ADMIN_KEY
} from "./music-auth.decorator"

@Injectable()
export class MusicAuthGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const requireAdmin = this.reflector.getAllAndOverride<boolean>(
			MUSIC_REQUIRE_ADMIN_KEY,
			[context.getHandler(), context.getClass()]
		)
		const isPublic = this.reflector.getAllAndOverride<boolean>(
			MUSIC_IS_PUBLIC_KEY,
			[context.getHandler(), context.getClass()]
		)

		// Defense in depth: admin endpoints can never be bypassed by @Public()
		if (isPublic && !requireAdmin) {
			return true
		}

		const req = context.switchToHttp().getRequest()
		const rawUserId = req?.headers?.[CONTEXT_HEADERS.USER_ID]
		const userId = typeof rawUserId === "string" ? rawUserId.trim() : ""

		if (!userId) {
			throw new UnauthorizedException("未登录或登录已过期")
		}

		req.user = {
			userId,
			roles: String(req?.headers?.[CONTEXT_HEADERS.USER_ROLES] || "")
				.split(",")
				.map(r => r.trim())
				.filter(Boolean)
		}
		return true
	}
}
