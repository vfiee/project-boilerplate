import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import {
	CONTEXT_HEADERS,
	EVENT_TOPICS,
	SERVICE_NAMES
} from "../../packages/contracts/src"
import { MusicServiceModule } from "../../apps/music-service/src/music-service.module"

describe("MusicService E2E", () => {
	let app: NestNodeApplication

	beforeAll(async () => {
		const mod = await Test.createTestingModule({
			imports: [MusicServiceModule]
		}).compile()
		app = mod.createNestApplication<NestNodeApplication>(new NodeAdapter())
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	it("GET /music/health returns ok", async () => {
		const res = await request(app.getHttpServer())
			.get("/music/health")
			.expect(200)
		expect(res.body).toEqual({ status: "ok", service: SERVICE_NAMES.MUSIC })
	})

	it("GET /music/ping-event returns event envelope", async () => {
		const res = await request(app.getHttpServer())
			.get("/music/ping-event")
			.expect(200)
		expect(res.body.topic).toBe(EVENT_TOPICS.AUDIT_RECORDED)
		expect(res.body.source).toBe(SERVICE_NAMES.MUSIC)
	})

	it("GET /admin/overview enforces login (401 without user header, 200 with)", async () => {
		await request(app.getHttpServer()).get("/admin/overview").expect(401)
		const res = await request(app.getHttpServer())
			.get("/admin/overview")
			.set(CONTEXT_HEADERS.USER_ID, "admin-1")
			.set(CONTEXT_HEADERS.USER_ROLES, "ADMIN")
			.expect(200)
		expect(res.body).toEqual({ scope: "admin", userId: "admin-1" })
	})

	it("GET /app/home is public and GET /app/home/me requires login", async () => {
		const pub = await request(app.getHttpServer()).get("/app/home").expect(200)
		expect(pub.body).toEqual({ scope: "app", public: true })

		await request(app.getHttpServer()).get("/app/home/me").expect(401)
		const me = await request(app.getHttpServer())
			.get("/app/home/me")
			.set(CONTEXT_HEADERS.USER_ID, "user-1")
			.expect(200)
		expect(me.body).toEqual({ scope: "app", userId: "user-1" })
	})
})
