import { ArgumentsHost, ExecutionContext, ForbiddenException, HttpException, HttpStatus, UnauthorizedException } from "@nestjs/common"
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
	RabbitMqEventBusService,
	SERVICE_NAMES,
	ServiceClient,
	ensureArray,
	generateTraceId,
	getDeadLetterQueueName,
	maskSecret,
	normalizeBaseUrl,
	validateRequiredEnv
} from "../packages/common/src"
import {
	GatewayHealthController,
	GATEWAY_ROUTES,
	buildUpstreamUrl,
	createGatewayAuthMiddleware,
	isWhitelistedPath,
	matchGatewayRoute
} from "../apps/gateway/src/gateway.module"
import { AuditController, AuditService } from "../apps/audit-service/src/audit-service.module"
import { DemoController } from "../apps/demo-service/src/demo-service.module"
import { InfraHealthController } from "../apps/infra-service/src/infra-service.module"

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
		expect(normalizeBaseUrl("http://localhost:7002///")).toBe("http://localhost:7002")
		expect(maskSecret("abcdef1234")).toBe("***1234")
		expect(maskSecret("abc")).toBe("***")
		expect(ensureArray("a")).toEqual(["a"])
		expect(ensureArray(["a", "b"])).toEqual(["a", "b"])
	})

	it("validates required env variables", () => {
		expect(() => validateRequiredEnv("svc", ["FOO"], { FOO: "bar" })).not.toThrow()
		expect(() => validateRequiredEnv("svc", ["FOO", "BAR"], { FOO: " " })).toThrow(/FOO, BAR/)
	})

	it("covers InMemoryDistributedLock", async () => {
		const lock = new InMemoryDistributedLock()
		const token = await lock.acquire("k1", 1000)
		expect(token).toBeTruthy()
		await expect(lock.acquire("k1", 1000)).resolves.toBeNull()
		await expect(lock.release("k1", "wrong")).resolves.toBe(false)
		await expect(lock.release("k1", token!)).resolves.toBe(true)
		await expect(lock.release("k1", token!)).resolves.toBe(false)

		await expect(lock.withLock("k2", 1000, async () => "ok")).resolves.toBe("ok")
		await lock.acquire("k3", 1000)
		await expect(lock.withLock("k3", 1000, async () => "nope")).rejects.toThrow(/Failed to acquire lock/)
	})

	it("covers InMemoryIdempotencyStore", async () => {
		const store = new InMemoryIdempotencyStore()
		await expect(store.has("e1")).resolves.toBe(false)
		await expect(store.executeOnce("e1", 500, async () => 42)).resolves.toBe(42)
		await expect(store.executeOnce("e1", 500, async () => 99)).resolves.toBeNull()

		vi.spyOn(Date, "now").mockReturnValue(1000)
		await store.set("expired", 10)
		vi.spyOn(Date, "now").mockReturnValue(2000)
		await expect(store.has("expired")).resolves.toBe(false)
	})

	it("covers EventBus, DLX naming, and EventBusModule.forRoot", async () => {
		expect(DEFAULT_RETRY_LIMIT).toBe(3)
		expect(getDeadLetterQueueName("audit.recorded")).toBe("audit.recorded.dlq")

		const logBus = new LogEventBusService()
		const e1 = await logBus.publish(EVENT_TOPICS.AUDIT_RECORDED, { action: "A", resource: "R" })
		expect(e1.source).toBe(SERVICE_NAMES.DEMO)

		const rmqBus = new RabbitMqEventBusService("amqp://localhost:5672")
		expect(rmqBus.getConnectionUrl()).toBe("amqp://localhost:5672")
		const e2 = await rmqBus.publish(EVENT_TOPICS.MAIL_SEND, { to: "a@b.com", subject: "hi" }, { source: SERVICE_NAMES.IDENTITY, traceId: "t-1" })
		expect(e2.traceId).toBe("t-1")

		const modLog = EventBusModule.forRoot("")
		expect((modLog.providers![0] as any).useFactory()).toBeInstanceOf(LogEventBusService)

		const modRmq = EventBusModule.forRoot("amqp://localhost:5672")
		expect((modRmq.providers![0] as any).useFactory()).toBeInstanceOf(RabbitMqEventBusService)
	})

	it("covers InternalKeyGuard", () => {
		const guard = new InternalKeyGuard()
		const ctx = (headers: Record<string, string>) =>
			({ switchToHttp: () => ({ getRequest: () => ({ headers }) }) }) as unknown as ExecutionContext

		vi.stubEnv("INTERNAL_API_KEY", "")
		expect(guard.canActivate(ctx({}))).toBe(true)

		vi.stubEnv("INTERNAL_API_KEY", "secret-123")
		expect(guard.canActivate(ctx({ [CONTEXT_HEADERS.INTERNAL_KEY]: "secret-123" }))).toBe(true)
		expect(() => guard.canActivate(ctx({ [CONTEXT_HEADERS.INTERNAL_KEY]: "bad" }))).toThrow(ForbiddenException)
	})

	it("covers GlobalHttpExceptionFilter in dev and production", () => {
		const filter = new GlobalHttpExceptionFilter()

		vi.stubEnv("NODE_ENV", "development")
		const h1 = mockHost({ headers: { [CONTEXT_HEADERS.TRACE_ID]: "tr-1" }, method: "GET", url: "/x" })
		filter.catch(new HttpException("plain", HttpStatus.BAD_REQUEST), h1.host)
		expect(h1.res.statusCode).toBe(400)
		expect(h1.res.body).toMatchObject({ message: "plain", traceId: "tr-1" })

		const h2 = mockHost({ headers: {} })
		filter.catch(new HttpException({ message: ["a", "b"], error: "Bad" }, HttpStatus.UNPROCESSABLE_ENTITY), h2.host)
		expect(h2.res.body).toMatchObject({ message: "a; b", detail: "Bad" })

		const h3 = mockHost({ headers: {} })
		filter.catch(new HttpException({ message: "obj" }, HttpStatus.BAD_REQUEST), h3.host)
		expect(h3.res.body).toMatchObject({ message: "obj" })

		const h4 = mockHost({ headers: {} })
		filter.catch(new HttpException({}, HttpStatus.BAD_REQUEST), h4.host)
		expect(h4.res.body).toMatchObject({ message: "Internal server error" })

		const h4b = mockHost({ headers: {} })
		filter.catch(new HttpException(123 as any, HttpStatus.BAD_REQUEST), h4b.host)
		expect(h4b.res.body).toMatchObject({ message: "Internal server error" })

		const h5 = mockHost({ headers: {} })
		filter.catch(new Error("boom"), h5.host)
		expect(h5.res.body).toMatchObject({ statusCode: 500, message: "boom" })

		vi.stubEnv("NODE_ENV", "production")
		const h6 = mockHost({ headers: {} })
		filter.catch(new Error("secret db crash"), h6.host)
		expect(h6.res.statusCode).toBe(500)
		expect((h6.res.body as any).message).toBe("Internal server error")
		expect((h6.res.body as any).detail).toBeUndefined()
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

		vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({ ok: false, status: 502 } as Response)
		await expect(client.request("/fail", { headers: { [CONTEXT_HEADERS.INTERNAL_KEY]: "override" } })).rejects.toThrow(/502/)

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
			"/api/infra",
			"/api/demo"
		])
		expect(matchGatewayRoute("/api/audit/records")?.service).toBe(SERVICE_NAMES.AUDIT)
		expect(matchGatewayRoute("/unknown")).toBeUndefined()
		expect(isWhitelistedPath("/health/live")).toBe(true)
		expect(isWhitelistedPath("/api/audit/records")).toBe(false)
		expect(buildUpstreamUrl(GATEWAY_ROUTES[0], "/api/identity/auth/login")).toBe("http://127.0.0.1:7003/auth/login")
		vi.stubEnv("IDENTITY_SERVICE_URL", "http://identity-host:7003/")
		expect(buildUpstreamUrl(GATEWAY_ROUTES[0], "/api/identity/auth/login")).toBe("http://identity-host:7003/auth/login")
		vi.stubEnv("IDENTITY_SERVICE_URL", "")
		expect(buildUpstreamUrl(GATEWAY_ROUTES[0], "/api/identity")).toBe("http://127.0.0.1:7003/")
		expect(buildUpstreamUrl({ ...GATEWAY_ROUTES[0], prefix: "/x" }, "/xfoo")).toBe("http://127.0.0.1:7003/foo")

		vi.stubEnv("INTERNAL_API_KEY", "gw-key")
		const mw = createGatewayAuthMiddleware()
		const next1 = vi.fn()
		const req1 = { originalUrl: "/health/live", headers: {} as Record<string, string> }
		mw(req1, {}, next1)
		expect(next1).toHaveBeenCalledWith()
		expect(req1.headers[CONTEXT_HEADERS.INTERNAL_KEY]).toBe("gw-key")

		const next2 = vi.fn()
		mw({ url: "/api/audit/records", headers: {} }, {}, next2)
		expect(next2.mock.calls[0][0]).toBeInstanceOf(UnauthorizedException)

		const next3 = vi.fn()
		mw({ url: "/api/audit/records?page=1", headers: { authorization: "Bearer valid.jwt" } }, {}, next3)
		expect(next3).toHaveBeenCalledWith()

		const next4 = vi.fn()
		vi.stubEnv("INTERNAL_API_KEY", "")
		mw({ url: "/api/audit/records", headers: { authorization: "Bearer valid.jwt" } }, {}, next4)
		expect(next4).toHaveBeenCalledWith()

		const next5 = vi.fn()
		mw({ url: "", headers: {} }, {}, next5)
		expect(next5).toHaveBeenCalledWith()

		const gwHealth = new GatewayHealthController()
		expect(gwHealth.live().status).toBe("ok")
		expect(gwHealth.ready().routes).toHaveLength(4)

		const infraHealth = new InfraHealthController()
		expect(infraHealth.health().modules).toEqual(["storage", "mail", "messaging"])

		const auditSvc = new AuditService()
		const auditCtrl = new AuditController(auditSvc)
		expect(auditCtrl.health().service).toBe(SERVICE_NAMES.AUDIT)

		const demoCtrl = new DemoController(new LogEventBusService())
		expect(demoCtrl.health().service).toBe(SERVICE_NAMES.DEMO)
		const ev = await demoCtrl.pingEvent()
		await auditSvc.record(ev as any)
		expect(auditCtrl.records()).toHaveLength(1)
	})
})
