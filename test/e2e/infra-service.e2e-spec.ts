import { Test } from "@nestjs/testing"
import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { InfraServiceModule } from "../../apps/infra-service/src/infra-service.module"

describe("infra-service e2e", () => {
	let app: NestNodeApplication

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({
			imports: [InfraServiceModule]
		}).compile()
		app = moduleRef.createNestApplication<NestNodeApplication>(
			new NodeAdapter()
		)
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	it("GET /infra/health returns ok with storage/mail/messaging drivers", async () => {
		const res = await request(app.getHttpServer())
			.get("/infra/health")
			.expect(200)
		expect(res.body.status).toBe("ok")
		expect(res.body.service).toBe("infra-service")
		expect(res.body.modules).toEqual(["storage", "mail", "messaging"])
	})

	it("POST /infra/storage/presign-put returns presigned upload info", async () => {
		const res = await request(app.getHttpServer())
			.post("/infra/storage/presign-put")
			.send({ key: "avatars/u1.png", size: 1024, contentType: "image/png" })
			.expect(201)
		expect(res.body.key).toBe("avatars/u1.png")
		expect(res.body.mime).toBe("image/png")
		expect(res.body.extension).toBe("png")
		expect(res.body.presignUrl).toContain("avatars/u1.png")
	})
})
