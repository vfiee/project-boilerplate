import {
	ArgumentsHost,
	ExecutionContext,
	ForbiddenException,
	HttpException,
	HttpStatus,
	UnauthorizedException
} from "@nestjs/common"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
	CONTEXT_HEADERS,
	DEFAULT_RETRY_LIMIT,
	EVENT_TOPICS,
	EventBusModule,
	GlobalHttpExceptionFilter,
	InMemoryDistributedLock,
	InMemoryIdempotencyStore,
	InternalKeyGuard,
	LogEventBusService,
	MetricsRegistry,
	REDIS_RELEASE_LOCK_SCRIPT,
	RabbitMqEventBusService,
	RedisDistributedLock,
	RedisIdempotencyStore,
	SERVICE_NAMES,
	ServiceClient,
	createAmqpEventTransport,
	createLanguageMiddleware,
	ensureArray,
	generateTraceId,
	getDeadLetterQueueName,
	getRequestLanguage,
	maskSecret,
	normalizeBaseUrl,
	registerCommonI18nService,
	renderPrometheusMetrics,
	resolveLanguage,
	safeCompareSecret,
	translateCommon,
	translateMessage,
	validateRequiredEnv
} from "../packages/core/src"
import {
	GatewayHealthController,
	GatewayMetricsController,
	GatewayModule,
	GATEWAY_ROUTES,
	buildUpstreamUrl,
	createGatewayAuthMiddleware,
	createGatewayProxyMiddleware,
	createJwtVerifierFromEnv,
	gatewayMetrics,
	isWhitelistedPath,
	matchGatewayRoute,
	sanitizeInboundHeaders
} from "../apps/gateway/src/gateway.module"
import {
	AuditController,
	AuditService
} from "../apps/audit-service/src/audit-service.module"
import {
	MusicAdminOverviewController,
	MusicAppOverviewController,
	MusicAuthGuard,
	MusicHealthController
} from "../apps/music-service/src/music-service.module"

function mockHost(req: Record<string, any>) {
	const res = {
		statusCode: 200,
		body: undefined as unknown,
		status(code: number) {
			this.statusCode = code
			return this
		},
		json(payload: unknown) {
			this.body = payload
			return this
		}
	}
	const host = {
		switchToHttp: () => ({
			getRequest: () => req,
			getResponse: () => res
		})
	} as unknown as ArgumentsHost
	return { host, res }
}

describe("packages/common & microservices (100% coverage)", () => {
	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllEnvs()
	})

	it("covers utils helpers", () => {
		expect(generateTraceId()).toMatch(/^[0-9a-f-]{36}$/i)
		expect(normalizeBaseUrl("http://localhost:7002///")).toBe(
			"http://localhost:7002"
		)
		expect(maskSecret("abcdef1234")).toBe("***1234")
		expect(maskSecret("abc")).toBe("***")
		expect(ensureArray("a")).toEqual(["a"])
		expect(ensureArray(["a", "b"])).toEqual(["a", "b"])
	})

	it("validates required env variables", () => {
		expect(() =>
			validateRequiredEnv("svc", ["FOO"], { FOO: "bar" })
		).not.toThrow()
		expect(() =>
			validateRequiredEnv("svc", ["FOO", "BAR"], { FOO: " " })
		).toThrow(/FOO, BAR/)
	})

	it("covers InMemoryDistributedLock", async () => {
		const lock = new InMemoryDistributedLock()
		const token = await lock.acquire("k1", 1000)
		expect(token).toBeTruthy()
		await expect(lock.acquire("k1", 1000)).resolves.toBeNull()
		await expect(lock.release("k1", "wrong")).resolves.toBe(false)
		await expect(lock.release("k1", token!)).resolves.toBe(true)
		await expect(lock.release("k1", token!)).resolves.toBe(false)

		await expect(lock.withLock("k2", 1000, async () => "ok")).resolves.toBe(
			"ok"
		)
		await lock.acquire("k3", 1000)
		await expect(lock.withLock("k3", 1000, async () => "nope")).rejects.toThrow(
			/获取分布式锁失败/
		)
	})

	it("covers InMemoryIdempotencyStore", async () => {
		const store = new InMemoryIdempotencyStore()
		await expect(store.has("e1")).resolves.toBe(false)
		await expect(store.executeOnce("e1", 500, async () => 42)).resolves.toBe(42)
		await expect(
			store.executeOnce("e1", 500, async () => 99)
		).resolves.toBeNull()
		await store.delete("e1")
		await expect(store.has("e1")).resolves.toBe(false)
		await expect(
			store.executeOnce("err1", 500, async () => {
				throw new Error("boom")
			})
		).rejects.toThrow("boom")
		await expect(store.has("err1")).resolves.toBe(false)

		await store.set("live", 5000)
		await expect(store.has("live")).resolves.toBe(true)
		await store.delete("live")
		vi.spyOn(Date, "now").mockReturnValue(1000)
		await store.set("expired", 10)
		vi.spyOn(Date, "now").mockReturnValue(2000)
		await expect(store.has("expired")).resolves.toBe(false)
	})

	it("covers RedisDistributedLock and RedisIdempotencyStore", async () => {
		const kv = new Map<string, string>()
		const redisLock = new RedisDistributedLock({
			set: async (key, val, opts) => {
				if (opts?.NX && kv.has(key)) return null
				kv.set(key, val)
				return "OK"
			},
			eval: async (script, { keys, arguments: args }) => {
				expect(script).toBe(REDIS_RELEASE_LOCK_SCRIPT)
				if (kv.get(keys[0]) === args[0]) {
					kv.delete(keys[0])
					return 1
				}
				return 0
			}
		})

		const memLock = new InMemoryDistributedLock()
		vi.spyOn(Date, "now").mockReturnValue(1000)
		expect(await memLock.acquire("exp-lock", 10)).toBeTruthy()
		vi.spyOn(Date, "now").mockReturnValue(2000)
		expect(await memLock.acquire("other-lock", 100)).toBeTruthy()
		vi.restoreAllMocks()

		const tok = await redisLock.acquire("rk", 1000)
		expect(tok).toBeTruthy()
		await expect(redisLock.acquire("rk", 1000)).resolves.toBeNull()
		await expect(redisLock.release("rk", "wrong")).resolves.toBe(false)
		await expect(redisLock.release("rk", tok!)).resolves.toBe(true)
		await expect(
			redisLock.withLock("rk2", 1000, async () => "done")
		).resolves.toBe("done")
		await redisLock.acquire("rk3", 1000)
		await expect(
			redisLock.withLock("rk3", 1000, async () => "no")
		).rejects.toThrow(/获取分布式锁失败/)

		const idemSet = new Set<string>()
		const redisIdem = new RedisIdempotencyStore({
			exists: async key => (idemSet.has(key) ? 1 : 0),
			set: async (key, _val, opts) => {
				if (opts?.NX && idemSet.has(key)) return null
				idemSet.add(key)
				return "OK"
			},
			del: async key => {
				idemSet.delete(key)
				return 1
			}
		})
		await expect(redisIdem.has("ev1")).resolves.toBe(false)
		await redisIdem.set("ev-manual", 1000)
		await expect(redisIdem.has("ev-manual")).resolves.toBe(true)
		await redisIdem.delete("ev-manual")
		await expect(redisIdem.has("ev-manual")).resolves.toBe(false)
		await expect(
			redisIdem.executeOnce("ev1", 1000, async () => "first")
		).resolves.toBe("first")
		await expect(
			redisIdem.executeOnce("ev1", 1000, async () => "second")
		).resolves.toBeNull()
		await expect(
			redisIdem.executeOnce("ev-fail", 1000, async () => {
				throw new Error("redis-boom")
			})
		).rejects.toThrow("redis-boom")
		await expect(redisIdem.has("ev-fail")).resolves.toBe(false)
	})

	it("covers EventBus, DLX naming, and EventBusModule.forRoot", async () => {
		expect(DEFAULT_RETRY_LIMIT).toBe(3)
		expect(getDeadLetterQueueName("audit.recorded")).toBe("audit.recorded.dlq")

		const logBus = new LogEventBusService()
		const e1 = await logBus.publish(EVENT_TOPICS.AUDIT_RECORDED, {
			action: "A",
			resource: "R"
		})
		expect(e1.source).toBe(SERVICE_NAMES.MUSIC)

		const transportSend = vi.fn().mockResolvedValue(undefined)
		const rmqBus = new RabbitMqEventBusService("amqp://localhost:5672", {
			send: transportSend
		})
		expect(rmqBus.getConnectionUrl()).toBe("amqp://localhost:5672")
		const e2 = await rmqBus.publish(
			EVENT_TOPICS.MAIL_SEND,
			{ to: "a@b.com", subject: "hi" },
			{ source: SERVICE_NAMES.IDENTITY, traceId: "t-1" }
		)
		expect(e2.traceId).toBe("t-1")
		expect(transportSend).toHaveBeenCalledWith(EVENT_TOPICS.MAIL_SEND, e2, {
			dlq: "mail.send.dlq",
			maxRetries: DEFAULT_RETRY_LIMIT
		})
		const rmqNoTransport = new RabbitMqEventBusService("amqp://localhost:5672")
		await expect(
			rmqNoTransport.publish(EVENT_TOPICS.MAIL_SEND, {
				to: "a@b.com",
				subject: "hi"
			})
		).resolves.toBeDefined()

		const modLog = EventBusModule.forRoot("")
		expect((modLog.providers![0] as any).useFactory()).toBeInstanceOf(
			LogEventBusService
		)

		const modRmq = EventBusModule.forRoot("amqp://localhost:5672")
		expect((modRmq.providers![0] as any).useFactory()).toBeInstanceOf(
			RabbitMqEventBusService
		)
	})

	it("covers InternalKeyGuard with constant-time comparison", () => {
		expect(safeCompareSecret("abc", "abc")).toBe(true)
		expect(safeCompareSecret("abc", "abcd")).toBe(false)
		expect(safeCompareSecret("abc", "abd")).toBe(false)

		const guard = new InternalKeyGuard()
		const ctx = (headers: Record<string, string>) =>
			({
				switchToHttp: () => ({ getRequest: () => ({ headers }) })
			}) as unknown as ExecutionContext

		vi.stubEnv("INTERNAL_API_KEY", "")
		expect(guard.canActivate(ctx({}))).toBe(true)

		vi.stubEnv("INTERNAL_API_KEY", "secret-123")
		expect(
			guard.canActivate(ctx({ [CONTEXT_HEADERS.INTERNAL_KEY]: "secret-123" }))
		).toBe(true)
		expect(() =>
			guard.canActivate(ctx({ [CONTEXT_HEADERS.INTERNAL_KEY]: "bad" }))
		).toThrow(ForbiddenException)
	})

	it("covers GlobalHttpExceptionFilter in dev, production, and headersSent", () => {
		const filter = new GlobalHttpExceptionFilter()
		const sentRes = { headersSent: true, status: vi.fn() }
		filter.catch(new Error("ignored"), {
			switchToHttp: () => ({
				getRequest: () => ({}),
				getResponse: () => sentRes
			})
		} as unknown as ArgumentsHost)
		expect(sentRes.status).not.toHaveBeenCalled()

		vi.stubEnv("NODE_ENV", "development")
		const h1 = mockHost({
			headers: { [CONTEXT_HEADERS.TRACE_ID]: "tr-1" },
			method: "GET",
			url: "/x"
		})
		filter.catch(new HttpException("plain", HttpStatus.BAD_REQUEST), h1.host)
		expect(h1.res.statusCode).toBe(400)
		expect(h1.res.body).toMatchObject({ message: "plain", traceId: "tr-1" })

		const h2 = mockHost({ headers: {} })
		filter.catch(
			new HttpException(
				{ message: ["a", "b"], error: "Bad" },
				HttpStatus.UNPROCESSABLE_ENTITY
			),
			h2.host
		)
		expect(h2.res.body).toMatchObject({ message: "a; b", detail: "Bad" })

		const h3 = mockHost({ headers: {} })
		filter.catch(
			new HttpException({ message: "obj" }, HttpStatus.BAD_REQUEST),
			h3.host
		)
		expect(h3.res.body).toMatchObject({ message: "obj" })

		const h4 = mockHost({ headers: {} })
		filter.catch(new HttpException({}, HttpStatus.BAD_REQUEST), h4.host)
		expect(h4.res.body).toMatchObject({ message: "服务器内部错误" })

		const h4b = mockHost({ headers: {} })
		filter.catch(
			new HttpException(123 as any, HttpStatus.BAD_REQUEST),
			h4b.host
		)
		expect(h4b.res.body).toMatchObject({ message: "服务器内部错误" })

		const h5 = mockHost({ headers: {} })
		filter.catch(new Error("boom"), h5.host)
		expect(h5.res.body).toMatchObject({ statusCode: 500, message: "boom" })

		const h5b = mockHost({ headers: {} })
		filter.catch("raw non-error", h5b.host)
		expect(h5b.res.body).toMatchObject({
			statusCode: 500,
			message: "服务器内部错误"
		})

		vi.stubEnv("NODE_ENV", "production")
		const h6 = mockHost({ headers: {} })
		filter.catch(new Error("secret db crash"), h6.host)
		expect(h6.res.statusCode).toBe(500)
		expect((h6.res.body as any).message).toBe("服务器内部错误")
		expect((h6.res.body as any).detail).toBeUndefined()

		const h6en = mockHost({ headers: { [CONTEXT_HEADERS.LANG]: "en-US" } })
		filter.catch(new Error("secret db crash"), h6en.host)
		expect((h6en.res.body as any).message).toBe("Internal server error")
	})

	it("covers ServiceClient", async () => {
		vi.stubEnv("INTERNAL_API_KEY", "k-internal")
		const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
			ok: true,
			json: async () => ({ ok: true })
		} as Response)

		const client = new ServiceClient("http://127.0.0.1:7003/")
		const data = await client.request("users", {
			method: "POST",
			headers: { "X-Trace-Id": "tr-2", "X-Skip": undefined },
			body: { name: "alice" }
		})
		expect(data).toEqual({ ok: true })
		expect(fetchMock).toHaveBeenCalledTimes(1)

		vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
			ok: false,
			status: 502
		} as Response)
		await expect(
			client.request("/fail", {
				headers: { [CONTEXT_HEADERS.INTERNAL_KEY]: "override" }
			})
		).rejects.toThrow(/502/)

		vi.stubEnv("INTERNAL_API_KEY", "")
		vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
			ok: true,
			json: async () => ({ ok: true })
		} as Response)
		await expect(client.request("/no-key")).resolves.toEqual({ ok: true })
	})

	it("covers Gateway routing, auth middleware, Audit, Infra, and Demo modules", async () => {
		expect(GATEWAY_ROUTES.map(r => r.prefix)).toEqual([
			"/api/identity",
			"/api/audit",
			"/api/music",
			"/api/infrastructure/storage"
		])
		expect(matchGatewayRoute("/api/audit/records")?.service).toBe(
			SERVICE_NAMES.AUDIT
		)
		expect(matchGatewayRoute("/unknown")).toBeUndefined()
		expect(isWhitelistedPath("/health/live")).toBe(true)
		expect(isWhitelistedPath("/api/audit/records")).toBe(false)
		expect(
			buildUpstreamUrl(GATEWAY_ROUTES[0], "/api/identity/auth/login")
		).toBe("http://127.0.0.1:7003/auth/login")
		vi.stubEnv("IDENTITY_SERVICE_URL", "http://identity-host:7003/")
		expect(
			buildUpstreamUrl(GATEWAY_ROUTES[0], "/api/identity/auth/login")
		).toBe("http://identity-host:7003/auth/login")
		vi.stubEnv("IDENTITY_SERVICE_URL", "")
		expect(buildUpstreamUrl(GATEWAY_ROUTES[0], "/api/identity")).toBe(
			"http://127.0.0.1:7003/"
		)
		expect(
			buildUpstreamUrl({ ...GATEWAY_ROUTES[0], prefix: "/x" }, "/xfoo")
		).toBe("http://127.0.0.1:7003/foo")

		vi.stubEnv("INTERNAL_API_KEY", "gw-key")
		const mw = createGatewayAuthMiddleware()
		const next1 = vi.fn()
		const req1 = {
			originalUrl: "/health/live",
			headers: {} as Record<string, string>
		}
		mw(req1, {}, next1)
		expect(next1).toHaveBeenCalledWith()
		expect(req1.headers[CONTEXT_HEADERS.INTERNAL_KEY]).toBe("gw-key")

		// Gateway no longer guesses downstream auth; missing token passes through to downstream APP_GUARD
		const next2 = vi.fn()
		mw({ url: "/api/audit/records", headers: {} }, {}, next2)
		expect(next2).toHaveBeenCalledWith()

		const next3 = vi.fn()
		mw(
			{
				url: "/api/audit/records?page=1",
				headers: { authorization: "Bearer valid.jwt" }
			},
			{},
			next3
		)
		expect(next3).toHaveBeenCalledWith()

		const next4 = vi.fn()
		vi.stubEnv("INTERNAL_API_KEY", "")
		mw(
			{
				url: "/api/audit/records",
				headers: { authorization: "Bearer valid.jwt" }
			},
			{},
			next4
		)
		expect(next4).toHaveBeenCalledWith()

		const next5 = vi.fn()
		mw({ url: "", headers: {} }, {}, next5)
		expect(next5).toHaveBeenCalledWith()

		const mwVerified = createGatewayAuthMiddleware(token => {
			if (token === "good") return { userId: "u-1", roles: ["ADMIN", "USER"] }
			throw new Error("bad sig")
		})
		const reqGood = {
			url: "/api/audit/records",
			headers: { authorization: "Bearer good" } as Record<string, string>
		}
		const nextGood = vi.fn()
		mwVerified(reqGood, {}, nextGood)
		expect(nextGood).toHaveBeenCalledWith()
		expect(reqGood.headers[CONTEXT_HEADERS.USER_ID]).toBe("u-1")
		expect(reqGood.headers[CONTEXT_HEADERS.USER_ROLES]).toBe("ADMIN,USER")

		const nextBad = vi.fn()
		mwVerified(
			{ url: "/api/audit/records", headers: { authorization: "Bearer bad" } },
			{},
			nextBad
		)
		expect(nextBad.mock.calls[0][0]).toBeInstanceOf(UnauthorizedException)

		// Optional / public / protected routes: Gateway verifies ANY supplied Bearer token uniformly
		vi.stubEnv("INTERNAL_API_KEY", "gw-key")
		const reqAppGuest = {
			url: "/api/music/app/v1/home",
			headers: {} as Record<string, string>
		}
		const nextAppGuest = vi.fn()
		mwVerified(reqAppGuest, {}, nextAppGuest)
		expect(nextAppGuest).toHaveBeenCalledWith()
		expect(reqAppGuest.headers[CONTEXT_HEADERS.INTERNAL_KEY]).toBe("gw-key")

		vi.stubEnv("INTERNAL_API_KEY", "")
		const reqAppGuestNoKey = {
			url: "/api/music/app/v1/home",
			headers: {} as Record<string, string>
		}
		const nextAppGuestNoKey = vi.fn()
		mwVerified(reqAppGuestNoKey, {}, nextAppGuestNoKey)
		expect(nextAppGuestNoKey).toHaveBeenCalledWith()

		const reqAppBadToken = {
			url: "/api/music/app/v1/home",
			headers: { authorization: "Bearer expired" } as Record<string, string>
		}
		const nextAppBadToken = vi.fn()
		mwVerified(reqAppBadToken, {}, nextAppBadToken)
		expect(nextAppBadToken.mock.calls[0][0]).toBeInstanceOf(
			UnauthorizedException
		)

		const gwHealth = new GatewayHealthController()
		expect(gwHealth.live().status).toBe("ok")
		expect(gwHealth.ready().routes).toHaveLength(4)

		const auditSvc = new AuditService(2)
		const auditCtrl = new AuditController(auditSvc)
		expect(auditCtrl.health().service).toBe(SERVICE_NAMES.AUDIT)
		const evt = (action: string) => ({
			eventId: action,
			topic: EVENT_TOPICS.AUDIT_RECORDED,
			source: SERVICE_NAMES.MUSIC,
			traceId: action,
			timestamp: new Date().toISOString(),
			payload: { action, resource: "music" }
		})
		await auditSvc.record(evt("A1"))
		await auditSvc.record(evt("A2"))
		await auditSvc.record(evt("A3"))
		const listCopy = auditSvc.list()
		expect(listCopy.map(r => r.eventId)).toEqual(["A2", "A3"])
		listCopy.pop()
		expect(auditSvc.list()).toHaveLength(2)

		const musicCtrl = new MusicHealthController(new LogEventBusService())
		expect(musicCtrl.health().service).toBe(SERVICE_NAMES.MUSIC)
		const ev = await musicCtrl.pingEvent()
		await auditSvc.record(ev as any)
		expect(auditCtrl.records()).toHaveLength(2)
		expect(new AuditService().list()).toEqual([])

		// MusicAuthGuard (global default-deny + @Public / @OptionalAuth / @RequireAdmin)
		const guardPublic = new MusicAuthGuard({
			getAllAndOverride: (key: string) => key === "auth:isPublic"
		} as any)
		expect(
			guardPublic.canActivate({
				getHandler: () => ({}),
				getClass: () => ({}),
				switchToHttp: () => ({ getRequest: () => ({ headers: {} }) })
			} as any)
		).toBe(true)

		const guardOptional = new MusicAuthGuard({
			getAllAndOverride: (key: string) => key === "auth:isOptional"
		} as any)
		expect(
			guardOptional.canActivate({
				getHandler: () => ({}),
				getClass: () => ({}),
				switchToHttp: () => ({ getRequest: () => ({ headers: {} }) })
			} as any)
		).toBe(true)

		const guardDefaultDeny = new MusicAuthGuard({
			getAllAndOverride: () => undefined
		} as any)
		expect(() =>
			guardDefaultDeny.canActivate({
				getHandler: () => ({}),
				getClass: () => ({}),
				switchToHttp: () => ({ getRequest: () => ({ headers: {} }) })
			} as any)
		).toThrow(UnauthorizedException)

		const guardAdmin = new MusicAuthGuard({
			getAllAndOverride: () => true
		} as any)
		expect(() =>
			guardAdmin.canActivate({
				getHandler: () => ({}),
				getClass: () => ({}),
				switchToHttp: () => ({ getRequest: () => ({ headers: {} }) })
			} as any)
		).toThrow(UnauthorizedException)

		const reqAdminOk: Record<string, any> = {
			headers: {
				[CONTEXT_HEADERS.USER_ID]: "u-admin",
				[CONTEXT_HEADERS.USER_ROLES]: "ADMIN, OPERATOR"
			}
		}
		expect(
			guardAdmin.canActivate({
				getHandler: () => ({}),
				getClass: () => ({}),
				switchToHttp: () => ({ getRequest: () => reqAdminOk })
			} as any)
		).toBe(true)
		expect(reqAdminOk.user).toEqual({
			userId: "u-admin",
			roles: ["ADMIN", "OPERATOR"]
		})

		const reqUserNoRoles: Record<string, any> = {
			headers: {
				[CONTEXT_HEADERS.USER_ID]: "u-basic"
			}
		}
		expect(
			guardAdmin.canActivate({
				getHandler: () => ({}),
				getClass: () => ({}),
				switchToHttp: () => ({ getRequest: () => reqUserNoRoles })
			} as any)
		).toBe(true)
		expect(reqUserNoRoles.user).toEqual({
			userId: "u-basic",
			roles: []
		})

		const adminCtrl = new MusicAdminOverviewController()
		expect(adminCtrl.overview({ user: { userId: "a1" } })).toEqual({
			scope: "admin",
			userId: "a1"
		})
		expect(adminCtrl.overview({})).toEqual({ scope: "admin", userId: null })

		const appCtrl = new MusicAppOverviewController()
		expect(appCtrl.home()).toEqual({ scope: "app", public: true })
		expect(appCtrl.me({ user: { userId: "u1" } })).toEqual({
			scope: "app",
			userId: "u1"
		})
		expect(appCtrl.me({})).toEqual({ scope: "app", userId: null })
	})

	it("covers Gateway header sanitization, reverse proxy, timeout (504), and error (502)", async () => {
		const cleaned = sanitizeInboundHeaders({
			Connection: "keep-alive",
			"X-Internal-Key": "spoof",
			"X-User-Id": "spoof-user",
			"X-User-Roles": "SUPER_ADMIN",
			"X-Custom-Lang": "zh-cn"
		})
		expect(cleaned).toEqual({ "x-custom-lang": "zh-cn" })

		const consumer = { apply: vi.fn().mockReturnValue({ forRoutes: vi.fn() }) }
		new GatewayModule().configure(consumer as any)
		expect(consumer.apply).toHaveBeenCalledTimes(1)
		const metricsMw = consumer.apply.mock.calls[0][0]
		const beforeCount = gatewayMetrics.getRequestsTotal()
		const mwNext = vi.fn()
		const handlers: Record<string, () => void> = {}
		const mockRes = {
			setHeader: vi.fn(),
			on: (event: string, cb: () => void) => {
				handlers[event] = cb
			}
		}
		metricsMw({}, mockRes, mwNext)
		expect(mwNext).toHaveBeenCalledTimes(1)
		expect(mockRes.setHeader).toHaveBeenCalledWith(
			"x-content-type-options",
			"nosniff"
		)
		expect(mockRes.setHeader).toHaveBeenCalledWith("x-frame-options", "DENY")
		expect(mockRes.setHeader).toHaveBeenCalledWith(
			"referrer-policy",
			"no-referrer"
		)
		expect(gatewayMetrics.getRequestsTotal()).toBe(beforeCount + 1)
		expect(gatewayMetrics.getRequestsInFlight()).toBe(1)
		handlers.finish()
		handlers.close()
		expect(gatewayMetrics.getRequestsInFlight()).toBe(0)
		expect(new GatewayMetricsController().metrics()).toContain(
			`http_requests_in_flight{service="${SERVICE_NAMES.GATEWAY}"} 0`
		)
		// Also cover optional chaining when res has no setHeader/on
		metricsMw({}, {}, vi.fn())
		gatewayMetrics.endRequest()

		const proxy = createGatewayProxyMiddleware(50)
		const next = vi.fn()
		proxy({ url: "/health/live", headers: {} }, {}, next)
		expect(next).toHaveBeenCalledTimes(1)
		proxy({ headers: {} }, {}, vi.fn())

		const { createServer } = await import("http")
		const { Readable, Writable } = await import("stream")
		const upstream = createServer((_req, res) => {
			res.writeHead(200, { "content-type": "application/json" })
			res.end(JSON.stringify({ proxied: true }))
		})
		const slowUpstream = createServer((_req, _res) => {
			// intentionally never responds to trigger 504 timeout
		})
		await new Promise<void>(resolve => upstream.listen(0, "127.0.0.1", resolve))
		await new Promise<void>(resolve =>
			slowUpstream.listen(0, "127.0.0.1", resolve)
		)
		const addr = upstream.address() as any
		const slowAddr = slowUpstream.address() as any

		const prev = process.env.MUSIC_SERVICE_URL
		process.env.MUSIC_SERVICE_URL = `http://127.0.0.1:${addr.port}`
		try {
			let body = ""
			const resOk: any = new Writable({
				write(chunk, _enc, cb) {
					body += chunk.toString()
					cb()
				}
			})
			resOk.writeHead = vi.fn()
			const reqOk = Readable.from([]) as any
			reqOk.originalUrl = "/api/music/app/music/health"
			reqOk.method = "GET"
			reqOk.headers = { [CONTEXT_HEADERS.INTERNAL_KEY]: "gw-key" }
			reqOk.socket = { remoteAddress: "127.0.0.1" }

			await new Promise<void>(resolve => {
				resOk.on("finish", resolve)
				proxy(reqOk, resOk, vi.fn())
			})
			expect(JSON.parse(body)).toEqual({ proxied: true })

			// Parsed JSON object body (already consumed stream)
			let postBody = ""
			const resPostObj: any = new Writable({
				write(chunk, _enc, cb) {
					postBody += chunk.toString()
					cb()
				}
			})
			resPostObj.writeHead = vi.fn()
			const reqPostObj: any = {
				originalUrl: "/api/music/app/music/create",
				method: "POST",
				headers: { "content-type": "application/json" },
				body: { title: "Song" },
				readableEnded: true
			}
			await new Promise<void>(resolve => {
				resPostObj.on("finish", resolve)
				proxy(reqPostObj, resPostObj, vi.fn())
			})
			expect(JSON.parse(postBody)).toEqual({ proxied: true })

			// Parsed string body & unparsed POST stream
			const resPostStr: any = new Writable({
				write(_chunk, _enc, cb) {
					cb()
				}
			})
			resPostStr.writeHead = vi.fn()
			await new Promise<void>(resolve => {
				resPostStr.on("finish", resolve)
				proxy(
					{
						url: "/api/music/app/music/raw",
						method: "POST",
						headers: {},
						body: "raw-text",
						complete: true
					},
					resPostStr,
					vi.fn()
				)
			})
			const resPostStream: any = new Writable({
				write(_chunk, _enc, cb) {
					cb()
				}
			})
			resPostStream.writeHead = vi.fn()
			const reqPostStream = Readable.from(["chunk"]) as any
			reqPostStream.url = "/api/music/app/music/stream"
			reqPostStream.method = "POST"
			reqPostStream.headers = {}
			await new Promise<void>(resolve => {
				resPostStream.on("finish", resolve)
				proxy(reqPostStream, resPostStream, vi.fn())
			})

			// Slow upstream -> 504 Gateway Timeout
			process.env.MUSIC_SERVICE_URL = `http://127.0.0.1:${slowAddr.port}`
			const resTimeout: any = {
				headersSent: false,
				statusCode: 200,
				setHeader: vi.fn(),
				end: vi.fn()
			}
			const reqTimeout = Readable.from([]) as any
			reqTimeout.url = "/api/music/app/music/slow"
			reqTimeout.method = "GET"
			reqTimeout.headers = {}
			await new Promise<void>(resolve => {
				resTimeout.end.mockImplementation(() => resolve())
				proxy(reqTimeout, resTimeout, vi.fn())
			})
			expect(resTimeout.statusCode).toBe(504)

			// Upstream error -> 502 Bad Gateway
			process.env.MUSIC_SERVICE_URL = "http://127.0.0.1:1"
			const resErr: any = {
				headersSent: false,
				statusCode: 200,
				setHeader: vi.fn(),
				end: vi.fn()
			}
			const reqErr = Readable.from([]) as any
			reqErr.url = "/api/music/app/music/health?foo=1"
			reqErr.method = "GET"
			reqErr.headers = {}

			await new Promise<void>(resolve => {
				resErr.end.mockImplementation(() => resolve())
				proxy(reqErr, resErr, vi.fn())
			})
			expect(resErr.statusCode).toBe(502)

			// Upstream error when headers already sent
			const resSent: any = {
				headersSent: true,
				setHeader: vi.fn(),
				end: vi.fn()
			}
			const reqSent = Readable.from([]) as any
			reqSent.url = "/api/music/app/music/health"
			reqSent.method = "GET"
			reqSent.headers = {}
			proxy(reqSent, resSent, vi.fn())
			await new Promise(r => setTimeout(r, 30))
			expect(resSent.end).not.toHaveBeenCalled()
		} finally {
			upstream.close()
			slowUpstream.close()
			if (prev === undefined) delete process.env.MUSIC_SERVICE_URL
			else process.env.MUSIC_SERVICE_URL = prev
		}
	})

	it("covers createAmqpEventTransport, MetricsRegistry, and createJwtVerifierFromEnv", async () => {
		const assertQueue = vi.fn().mockResolvedValue(undefined)
		const sendToQueue = vi.fn().mockReturnValue(true)
		const transport = createAmqpEventTransport({ assertQueue, sendToQueue })
		await transport.send(
			EVENT_TOPICS.AUDIT_RECORDED,
			{
				eventId: "e-1",
				topic: EVENT_TOPICS.AUDIT_RECORDED,
				source: SERVICE_NAMES.MUSIC,
				traceId: "t-1",
				timestamp: new Date().toISOString(),
				payload: { ok: true }
			},
			{ dlq: "audit.recorded.dlq", maxRetries: 3 }
		)
		expect(assertQueue).toHaveBeenCalledTimes(2)
		expect(sendToQueue).toHaveBeenCalledTimes(1)

		const registry = new MetricsRegistry()
		expect(registry.getRequestsTotal()).toBe(0)
		expect(registry.getRequestsInFlight()).toBe(0)
		registry.incrementRequests()
		registry.beginRequest()
		expect(registry.getRequestsInFlight()).toBe(1)
		registry.endRequest()
		registry.endRequest()
		expect(registry.getRequestsInFlight()).toBe(0)
		const text = renderPrometheusMetrics(registry.snapshot("test-svc"))
		expect(text).toContain('http_requests_total{service="test-svc"} 2')
		expect(text).toContain('http_requests_in_flight{service="test-svc"} 0')

		// ServiceClient resilience: traceId, 204 No Content, retry on 503 then ok
		const origFetch = globalThis.fetch
		try {
			const mockFetch = vi
				.fn()
				.mockResolvedValueOnce(new Response(null, { status: 503 }))
				.mockResolvedValueOnce(
					new Response(JSON.stringify({ ok: true }), {
						status: 200,
						headers: { "content-type": "application/json" }
					})
				)
				.mockResolvedValueOnce(new Response(null, { status: 204 }))
			globalThis.fetch = mockFetch as any

			const resilientClient = new ServiceClient("http://127.0.0.1:7005")
			const okRes = await resilientClient.request<{ ok: boolean }>("/ping", {
				traceId: "trace-abc",
				lang: "en",
				retries: 1,
				retryDelayMs: 1
			})
			expect(okRes).toEqual({ ok: true })
			expect(mockFetch).toHaveBeenCalledTimes(2)
			expect(
				(mockFetch.mock.calls[0][1].headers as Record<string, string>)[
					CONTEXT_HEADERS.TRACE_ID
				]
			).toBe("trace-abc")
			expect(
				(mockFetch.mock.calls[0][1].headers as Record<string, string>)[
					CONTEXT_HEADERS.LANG
				]
			).toBe("en")

			const noContent = await resilientClient.request("/empty", {
				method: "DELETE"
			})
			expect(noContent).toBeUndefined()
		} finally {
			globalThis.fetch = origFetch
		}

		// JWT verifier branches
		expect(createJwtVerifierFromEnv({})).toBeUndefined()
		expect(() => createJwtVerifierFromEnv({ NODE_ENV: "production" })).toThrow(
			/Missing GATEWAY_JWT_SECRET or GATEWAY_JWT_PUBLIC_KEY_PATH/
		)

		const { sign } = await import("jsonwebtoken")
		const { generateKeyPairSync } = await import("crypto")
		const { mkdtempSync, writeFileSync, rmSync } = await import("fs")
		const { tmpdir } = await import("os")
		const { join } = await import("path")

		const hsVerifier = createJwtVerifierFromEnv({
			GATEWAY_JWT_SECRET: "super-secret"
		})!
		expect(
			hsVerifier(sign({ sub: "u-1", roles: ["ADMIN"] }, "super-secret"))
		).toEqual({
			userId: "u-1",
			roles: ["ADMIN"]
		})
		expect(hsVerifier(sign({ user: "u-2" }, "super-secret"))).toEqual({
			userId: "u-2",
			roles: []
		})
		expect(hsVerifier(sign({ id: "u-3" }, "super-secret"))).toEqual({
			userId: "u-3",
			roles: []
		})
		expect(hsVerifier(sign({}, "super-secret"))).toEqual({
			userId: "",
			roles: []
		})

		const { publicKey, privateKey } = generateKeyPairSync("rsa", {
			modulusLength: 2048
		})
		const dir = mkdtempSync(join(tmpdir(), "gw-jwt-"))
		const keyPath = join(dir, "pub.pem")
		writeFileSync(keyPath, publicKey.export({ type: "spki", format: "pem" }))
		try {
			const rsVerifier = createJwtVerifierFromEnv({
				GATEWAY_JWT_PUBLIC_KEY_PATH: keyPath
			})!
			const token = sign({ sub: "u-rs", roles: ["USER"] }, privateKey, {
				algorithm: "RS256"
			})
			expect(rsVerifier(token)).toEqual({ userId: "u-rs", roles: ["USER"] })
		} finally {
			rmSync(dir, { recursive: true, force: true })
		}
	})

	it("covers i18n language negotiation, middleware, and common translations (default zh-cn)", () => {
		expect(resolveLanguage()).toBe("zh-cn")
		expect(resolveLanguage("")).toBe("zh-cn")
		expect(resolveLanguage(["en-US,en;q=0.9"])).toBe("en")
		expect(resolveLanguage("zh-CN,zh;q=0.9")).toBe("zh-cn")
		expect(resolveLanguage("fr-FR")).toBe("zh-cn")

		expect(translateCommon("internalError")).toBe("服务器内部错误")
		expect(translateCommon("internalError", "en")).toBe("Internal server error")
		expect(translateCommon("unknown.key", "en", "fallback")).toBe("fallback")
		expect(translateCommon("unknown.key", "zh-cn")).toBe("unknown.key")
		expect(translateCommon("internalError", "fr" as any)).toBe("服务器内部错误")

		const mockI18n = {
			translate: vi
				.fn()
				.mockReturnValueOnce("来自 nestjs-i18n")
				.mockReturnValueOnce("common.missing")
		}
		registerCommonI18nService(mockI18n as any)
		expect(translateCommon("internalError", "zh-cn")).toBe("来自 nestjs-i18n")
		expect(translateCommon("missing", "zh-cn", "fb")).toBe("fb")
		registerCommonI18nService({
			translate: (k: string) =>
				k === "role.error.notFound" ? "抱歉，我们找不到您请求的角色。" : k
		} as any)
		expect(translateMessage("role.error.notFound", "zh-cn")).toBe(
			"抱歉，我们找不到您请求的角色。"
		)
		expect(translateMessage("other.missing.key", "zh-cn")).toBe(
			"other.missing.key"
		)
		expect(translateMessage("plain message", "zh-cn")).toBe("plain message")
		registerCommonI18nService(undefined)
		expect(translateMessage("role.error.notFound", "zh-cn")).toBe(
			"role.error.notFound"
		)

		expect(
			getRequestLanguage({ headers: { [CONTEXT_HEADERS.LANG]: "en" } })
		).toBe("en")
		expect(
			getRequestLanguage({ headers: { "accept-language": "en-GB" } })
		).toBe("en")
		expect(getRequestLanguage({})).toBe("zh-cn")

		const mw = createLanguageMiddleware()
		const req: any = { headers: { "accept-language": "en-US" } }
		const res: any = { setHeader: vi.fn() }
		const next = vi.fn()
		mw(req, res, next)
		expect(req.headers[CONTEXT_HEADERS.LANG]).toBe("en")
		expect(res.setHeader).toHaveBeenCalledWith(CONTEXT_HEADERS.LANG, "en")
		expect(next).toHaveBeenCalledTimes(1)

		const next2 = vi.fn()
		mw({}, {}, next2)
		expect(next2).toHaveBeenCalledTimes(1)
	})
})
