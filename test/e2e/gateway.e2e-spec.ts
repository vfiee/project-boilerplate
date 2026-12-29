import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { createTraceIdMiddleware } from "@boilerplate/core"
import { CONTEXT_HEADERS, SERVICE_NAMES } from "../../packages/contracts/src"
import { GatewayModule } from "../../apps/gateway/src/gateway.module"

describe("Gateway E2E", () => {
	let app: NestNodeApplication

	beforeAll(async () => {
		const mod = await Test.createTestingModule({
			imports: [GatewayModule]
		}).compile()
		app = mod.createNestApplication<NestNodeApplication>(new NodeAdapter())
		app.use(createTraceIdMiddleware())
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	it("GET /health/live returns ok with x-trace-id", async () => {
		const res = await request(app.getHttpServer())
			.get("/health/live")
			.expect(200)
		expect(res.body).toEqual({ status: "ok", service: SERVICE_NAMES.GATEWAY })
		expect(res.headers[CONTEXT_HEADERS.TRACE_ID]).toBeTruthy()
	})

	it("GET /health/ready returns registered routes", async () => {
		const res = await request(app.getHttpServer())
			.get("/health/ready")
			.expect(200)
		expect(res.body.status).toBe("ok")
		expect(res.body.routes).toContain("/api/music/admin")
		expect(res.body.routes).toContain("/api/music/app")
	})
})
