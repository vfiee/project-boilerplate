import {
	CommonI18nModule,
	MetricsRegistry,
	getRequestLanguage,
	normalizeBaseUrl,
	renderPrometheusMetrics,
	translateCommon
} from "@boilerplate/core"
import { CONTEXT_HEADERS, SERVICE_NAMES } from "@boilerplate/contracts"
import {
	Controller,
	Get,
	Header,
	MiddlewareConsumer,
	Module,
	NestModule,
	UnauthorizedException
} from "@nestjs/common"
import { readFileSync } from "fs"
import { request as httpRequest } from "http"
import { verify as verifyJwt } from "jsonwebtoken"

export interface IGatewayRouteRule {
	prefix: string
	service: string
	targetEnv: string
	defaultTarget: string
}

export const DEFAULT_PROXY_TIMEOUT_MS = 10_000

const HOP_BY_HOP_HEADERS = new Set([
	"connection",
	"keep-alive",
	"proxy-authenticate",
	"proxy-authorization",
	"te",
	"trailers",
	"transfer-encoding",
	"upgrade"
])

export const GATEWAY_WHITELIST_PATHS = [
	"/health/live",
	"/health/ready",
	"/metrics",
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
		defaultTarget: "http://127.0.0.1:7003"
	},
	{
		prefix: "/api/audit",
		service: SERVICE_NAMES.AUDIT,
		targetEnv: "AUDIT_SERVICE_URL",
		defaultTarget: "http://127.0.0.1:7004"
	},
	{
		prefix: "/api/music",
		service: SERVICE_NAMES.MUSIC,
		targetEnv: "MUSIC_SERVICE_URL",
		defaultTarget: "http://127.0.0.1:7005"
	},
	{
		prefix: "/api/infrastructure/storage",
		service: SERVICE_NAMES.INFRASTRUCTURE,
		targetEnv: "INFRASTRUCTURE_STORAGE_URL",
		defaultTarget: "http://127.0.0.1:7006/storage"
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
	const base = normalizeBaseUrl(
		process.env[route.targetEnv] || route.defaultTarget
	)
	const stripped = requestPath.slice(route.prefix.length) || "/"
	return `${base}${stripped.startsWith("/") ? stripped : `/${stripped}`}`
}

export function sanitizeInboundHeaders(
	headers: Record<string, any>
): Record<string, any> {
	const clean: Record<string, any> = {}
	for (const [key, value] of Object.entries(headers)) {
		const lower = key.toLowerCase()
		if (
			HOP_BY_HOP_HEADERS.has(lower) ||
			lower === CONTEXT_HEADERS.INTERNAL_KEY ||
			lower === CONTEXT_HEADERS.USER_ID ||
			lower === CONTEXT_HEADERS.USER_ROLES
		) {
			continue
		}
		clean[lower] = value
	}
	return clean
}

export interface IGatewayAuthUser {
	userId: string
	roles: string[]
}

export type GatewayJwtVerifier = (token: string) => IGatewayAuthUser

export function createJwtVerifierFromEnv(
	env: NodeJS.ProcessEnv = process.env
): GatewayJwtVerifier | undefined {
	const secretOrKey = env.GATEWAY_JWT_SECRET?.trim()
		? env.GATEWAY_JWT_SECRET.trim()
		: env.GATEWAY_JWT_PUBLIC_KEY_PATH?.trim()
			? readFileSync(env.GATEWAY_JWT_PUBLIC_KEY_PATH.trim(), "utf8")
			: undefined

	if (!secretOrKey) {
		if (env.NODE_ENV === "production") {
			throw new Error(
				"[gateway] Missing GATEWAY_JWT_SECRET or GATEWAY_JWT_PUBLIC_KEY_PATH in production"
			)
		}
		return undefined
	}

	return (token: string): IGatewayAuthUser => {
		const payload = verifyJwt(token, secretOrKey) as Record<string, any>
		const userId = String(payload.sub ?? payload.user ?? payload.id ?? "")
		const rawRoles = Array.isArray(payload.roles) ? payload.roles : []
		return {
			userId,
			roles: rawRoles.map(String)
		}
	}
}

export const gatewayMetrics = new MetricsRegistry()

export function createGatewayAuthMiddleware(verifier?: GatewayJwtVerifier) {
	return (req: any, _res: any, next: (err?: unknown) => void) => {
		const path: string = (req.originalUrl || req.url || "").split("?")[0]
		const route = matchGatewayRoute(path)

		// Strip client-spoofed trusted identity headers before gateway sets them
		delete req.headers[CONTEXT_HEADERS.INTERNAL_KEY]
		delete req.headers[CONTEXT_HEADERS.USER_ID]
		delete req.headers[CONTEXT_HEADERS.USER_ROLES]

		if (!route || isWhitelistedPath(path)) {
			if (process.env.INTERNAL_API_KEY) {
				req.headers[CONTEXT_HEADERS.INTERNAL_KEY] = process.env.INTERNAL_API_KEY
			}
			return next()
		}

		const lang = getRequestLanguage(req)
		req.headers[CONTEXT_HEADERS.LANG] = lang

		const authHeader: string = req.headers?.authorization || ""
		const hasBearer = authHeader.startsWith("Bearer ") && authHeader.length > 7

		if (hasBearer && verifier) {
			try {
				const token = authHeader.slice(7).trim()
				const identity = verifier(token)
				req.headers[CONTEXT_HEADERS.USER_ID] = identity.userId
				req.headers[CONTEXT_HEADERS.USER_ROLES] = identity.roles.join(",")
			} catch {
				return next(
					new UnauthorizedException(translateCommon("invalidBearerToken", lang))
				)
			}
		}

		if (process.env.INTERNAL_API_KEY) {
			req.headers[CONTEXT_HEADERS.INTERNAL_KEY] = process.env.INTERNAL_API_KEY
		}
		return next()
	}
}

export function createGatewayProxyMiddleware(
	timeoutMs = DEFAULT_PROXY_TIMEOUT_MS
) {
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
		const sanitized = sanitizeInboundHeaders(req.headers)
		const forwardHeaders: Record<string, any> = {
			...sanitized,
			host: targetUrl.host
		}
		for (const trustedHeader of [
			CONTEXT_HEADERS.INTERNAL_KEY,
			CONTEXT_HEADERS.USER_ID,
			CONTEXT_HEADERS.USER_ROLES
		]) {
			if (req.headers?.[trustedHeader]) {
				forwardHeaders[trustedHeader] = req.headers[trustedHeader]
			}
		}
		if (req.socket?.remoteAddress) {
			forwardHeaders["x-forwarded-for"] = req.socket.remoteAddress
		}

		const hasParsedBody =
			req.body !== undefined &&
			req.method !== "GET" &&
			req.method !== "HEAD" &&
			Boolean(req.readableEnded || req.complete)
		const serializedBody = hasParsedBody
			? typeof req.body === "string" || Buffer.isBuffer(req.body)
				? req.body
				: JSON.stringify(req.body)
			: undefined
		if (serializedBody !== undefined) {
			forwardHeaders["content-length"] = String(
				Buffer.byteLength(serializedBody)
			)
		}

		const upstreamReq = httpRequest(
			targetUrl,
			{
				method: req.method,
				headers: forwardHeaders
			},
			upstreamRes => {
				res.writeHead(upstreamRes.statusCode as number, upstreamRes.headers)
				upstreamRes.pipe(res, { end: true })
			}
		)

		upstreamReq.setTimeout(timeoutMs, () => {
			upstreamReq.destroy(new Error(`Upstream timeout after ${timeoutMs}ms`))
		})

		upstreamReq.on("error", err => {
			if (!res.headersSent) {
				const lang = getRequestLanguage(req)
				const isTimeout = err.message.includes("timeout")
				const statusCode = isTimeout ? 504 : 502
				res.statusCode = statusCode
				res.setHeader("content-type", "application/json")
				res.end(
					JSON.stringify({
						statusCode,
						message: isTimeout
							? `${translateCommon("gatewayTimeout", lang)} (${route.service})`
							: `${translateCommon("badGateway", lang)} (${route.service})`
					})
				)
			}
		})

		if (serializedBody !== undefined) {
			upstreamReq.end(serializedBody)
		} else if (req.method === "GET" || req.method === "HEAD") {
			upstreamReq.end()
		} else {
			req.pipe(upstreamReq, { end: true })
		}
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

@Controller("metrics")
export class GatewayMetricsController {
	@Get()
	@Header("content-type", "text/plain; version=0.0.4; charset=utf-8")
	metrics(): string {
		return renderPrometheusMetrics(
			gatewayMetrics.snapshot(SERVICE_NAMES.GATEWAY)
		)
	}
}

@Module({
	imports: [CommonI18nModule],
	controllers: [GatewayHealthController, GatewayMetricsController]
})
export class GatewayModule implements NestModule {
	configure(consumer: MiddlewareConsumer) {
		consumer
			.apply(
				(_req: any, res: any, next: () => void) => {
					res.setHeader?.("x-content-type-options", "nosniff")
					res.setHeader?.("x-frame-options", "DENY")
					res.setHeader?.("referrer-policy", "no-referrer")
					gatewayMetrics.beginRequest()
					let finished = false
					const done = () => {
						if (!finished) {
							finished = true
							gatewayMetrics.endRequest()
						}
					}
					res.on?.("finish", done)
					res.on?.("close", done)
					next()
				},
				createGatewayAuthMiddleware(createJwtVerifierFromEnv()),
				createGatewayProxyMiddleware()
			)
			.forRoutes("*")
	}
}
