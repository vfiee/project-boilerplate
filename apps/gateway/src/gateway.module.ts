import { Controller, Get, Module, UnauthorizedException } from "@nestjs/common"
import { CONTEXT_HEADERS, SERVICE_NAMES } from "../../../packages/contracts/src"
import { normalizeBaseUrl } from "../../../packages/common/src/utils"

export interface IGatewayRouteRule {
	prefix: string
	service: string
	targetEnv: string
	defaultTarget: string
	authRequired: boolean
}

export const GATEWAY_WHITELIST_PATHS = [
	"/health/live",
	"/health/ready",
	"/api/identity/auth/login",
	"/api/identity/auth/sign-up",
	"/api/identity/auth/refresh",
	"/api/identity/reset-password"
]

export const GATEWAY_ROUTES: IGatewayRouteRule[] = [
	{
		prefix: "/api/identity",
		service: SERVICE_NAMES.IDENTITY,
		targetEnv: "IDENTITY_SERVICE_URL",
		defaultTarget: "http://127.0.0.1:7003",
		authRequired: false
	},
	{
		prefix: "/api/audit",
		service: SERVICE_NAMES.AUDIT,
		targetEnv: "AUDIT_SERVICE_URL",
		defaultTarget: "http://127.0.0.1:7004",
		authRequired: true
	},
	{
		prefix: "/api/infra",
		service: SERVICE_NAMES.INFRA,
		targetEnv: "INFRA_SERVICE_URL",
		defaultTarget: "http://127.0.0.1:7005",
		authRequired: true
	},
	{
		prefix: "/api/demo",
		service: SERVICE_NAMES.DEMO,
		targetEnv: "DEMO_SERVICE_URL",
		defaultTarget: "http://127.0.0.1:7006",
		authRequired: false
	}
]

export function matchGatewayRoute(path: string): IGatewayRouteRule | undefined {
	return GATEWAY_ROUTES.find(
		route => path === route.prefix || path.startsWith(`${route.prefix}/`)
	)
}

export function isWhitelistedPath(path: string): boolean {
	return GATEWAY_WHITELIST_PATHS.some(
		entry => path === entry || path.startsWith(`${entry}/`)
	)
}

export function buildUpstreamUrl(
	route: IGatewayRouteRule,
	requestPath: string
): string {
	const base = normalizeBaseUrl(process.env[route.targetEnv] || route.defaultTarget)
	const stripped = requestPath.slice(route.prefix.length) || "/"
	return `${base}${stripped.startsWith("/") ? stripped : `/${stripped}`}`
}

export function createGatewayAuthMiddleware() {
	return (req: any, _res: any, next: (err?: unknown) => void) => {
		const path: string = (req.originalUrl || req.url || "").split("?")[0]
		const route = matchGatewayRoute(path)

		if (!route || !route.authRequired || isWhitelistedPath(path)) {
			if (process.env.INTERNAL_API_KEY) {
				req.headers[CONTEXT_HEADERS.INTERNAL_KEY] = process.env.INTERNAL_API_KEY
			}
			return next()
		}

		const authHeader: string = req.headers?.authorization || ""
		if (!authHeader.startsWith("Bearer ") || authHeader.length <= 7) {
			return next(new UnauthorizedException("Missing bearer token"))
		}

		if (process.env.INTERNAL_API_KEY) {
			req.headers[CONTEXT_HEADERS.INTERNAL_KEY] = process.env.INTERNAL_API_KEY
		}
		return next()
	}
}

@Controller("health")
export class GatewayHealthController {
	@Get("live")
	live() {
		return {
			status: "ok",
			service: SERVICE_NAMES.GATEWAY
		}
	}

	@Get("ready")
	ready() {
		return {
			status: "ok",
			service: SERVICE_NAMES.GATEWAY,
			routes: GATEWAY_ROUTES.map(r => r.prefix)
		}
	}
}

@Module({
	controllers: [GatewayHealthController]
})
export class GatewayModule {}
