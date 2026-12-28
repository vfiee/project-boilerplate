import { normalizeBaseUrl } from "@boilerplate/common"
import { CONTEXT_HEADERS, SERVICE_NAMES } from "@boilerplate/contracts"
import {
	Controller,
	Get,
	MiddlewareConsumer,
	Module,
	NestModule,
	UnauthorizedException
} from "@nestjs/common"
import { request as httpRequest } from "http"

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

export function createGatewayProxyMiddleware() {
	return (req: any, res: any, next: () => void) => {
		const rawUrl: string = req.originalUrl || req.url || ""
		const [path, query] = rawUrl.split("?")
		const route = matchGatewayRoute(path)
		if (!route) {
			return next()
		}

		const targetUrl = new URL(
			`${buildUpstreamUrl(route, path)}${query ? `?${query}` : ""}`
		)
		const requester = httpRequest

		const upstreamReq = requester(
			targetUrl,
			{
				method: req.method,
				headers: {
					...req.headers,
					host: targetUrl.host
				}
			},
			upstreamRes => {
				res.writeHead(upstreamRes.statusCode as number, upstreamRes.headers)
				upstreamRes.pipe(res, { end: true })
			}
		)

		upstreamReq.on("error", err => {
			if (!res.headersSent) {
				res.statusCode = 502
				res.setHeader("content-type", "application/json")
				res.end(
					JSON.stringify({
						statusCode: 502,
						message: `Bad Gateway: ${route.service} unavailable`,
						detail: err.message
					})
				)
			}
		})

		req.pipe(upstreamReq, { end: true })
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
export class GatewayModule implements NestModule {
	configure(consumer: MiddlewareConsumer) {
		consumer
			.apply(createGatewayAuthMiddleware(), createGatewayProxyMiddleware())
			.forRoutes("*")
	}
}
