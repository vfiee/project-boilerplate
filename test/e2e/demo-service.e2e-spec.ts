import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { EVENT_TOPICS, SERVICE_NAMES } from "../../packages/contracts/src"
import { DemoServiceModule } from "../../apps/demo-service/src/demo-service.module"

describe("DemoService E2E", () => {
	let app: NestNodeApplication

	beforeAll(async () => {
		const mod = await Test.createTestingModule({
			imports: [DemoServiceModule]
		}).compile()
		app = mod.createNestApplication<NestNodeApplication>(new NodeAdapter())
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	it("GET /demo/health returns ok", async () => {
		const res = await request(app.getHttpServer())
			.get("/demo/health")
			.expect(200)
		expect(res.body).toEqual({ status: "ok", service: SERVICE_NAMES.DEMO })
	})

	it("GET /demo/ping-event publishes audit.recorded envelope", async () => {
		const res = await request(app.getHttpServer())
			.get("/demo/ping-event")
			.expect(200)
		expect(res.body.topic).toBe(EVENT_TOPICS.AUDIT_RECORDED)
		expect(res.body.source).toBe(SERVICE_NAMES.DEMO)
		expect(res.body.eventId).toBeTruthy()
	})
})
