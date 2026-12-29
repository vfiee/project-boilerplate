import {
	CommonI18nModule,
	EVENT_BUS,
	LogEventBusService
} from "@boilerplate/core"
import { StorageService } from "@boilerplate/storage"
import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"
import { ConfigModule } from "@nestjs/config"
import { RouterModule as NestJsRouterModule } from "@nestjs/core"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import {
	CONTEXT_HEADERS,
	EVENT_TOPICS,
	SERVICE_NAMES
} from "../../packages/contracts/src"
import { MusicAuthModule } from "../../apps/music-service/src/common/auth/music-auth.module"
import { MusicHealthController } from "../../apps/music-service/src/modules/health/music-health.controller"
import { MusicUserAdminController } from "../../apps/music-service/src/modules/profile/controllers/user.admin.controller"
import { MusicUserAppController } from "../../apps/music-service/src/modules/profile/controllers/user.app.controller"
import { MusicUserRepository } from "../../apps/music-service/src/modules/profile/repository/repositories/music-user.repository"
import { MusicUserService } from "../../apps/music-service/src/modules/profile/services/user.service"
import { MusicAdminOverviewController } from "../../apps/music-service/src/router/routes/routes.admin.module"
import { MusicAppOverviewController } from "../../apps/music-service/src/router/routes/routes.app.module"
import { Module } from "@nestjs/common"

const mockUserDoc = {
	_id: "doc-1",
	userId: "user-1",
	nickname: "Alice",
	bio: "hi",
	status: "NORMAL",
	tags: [],
	preferences: {
		audioQuality: "STANDARD",
		language: "zh-cn",
		autoplay: true,
		favoriteGenres: []
	},
	stats: { playlistCount: 0, likedTrackCount: 0, listenSeconds: 0 }
}

const mockRepo = {
	findAll: vi.fn().mockResolvedValue([mockUserDoc]),
	getTotal: vi.fn().mockResolvedValue(1),
	findOne: vi.fn().mockResolvedValue(mockUserDoc),
	create: vi.fn().mockResolvedValue(mockUserDoc),
	save: vi.fn(async (d: any) => d),
	softDelete: vi.fn(async (d: any) => d)
}

@Module({
	providers: [
		MusicUserService,
		{ provide: MusicUserRepository, useValue: mockRepo },
		{
			provide: StorageService,
			useValue: {
				presignPutItem: vi.fn().mockResolvedValue({
					presignUrl: "https://s3.local/put",
					key: "k",
					expiredIn: 900,
					mime: "image/png",
					extension: "png"
				})
			}
		}
	],
	controllers: [MusicAdminOverviewController, MusicUserAdminController]
})
class TestAdminRoutesModule {}

@Module({
	providers: [
		MusicUserService,
		{ provide: MusicUserRepository, useValue: mockRepo },
		{
			provide: StorageService,
			useValue: {
				presignPutItem: vi.fn().mockResolvedValue({
					presignUrl: "https://s3.local/put",
					key: "k",
					expiredIn: 900,
					mime: "image/png",
					extension: "png"
				})
			}
		}
	],
	controllers: [MusicAppOverviewController, MusicUserAppController]
})
class TestAppRoutesModule {}

describe("MusicService E2E", () => {
	let app: NestNodeApplication

	beforeAll(async () => {
		const mod = await Test.createTestingModule({
			imports: [
				CommonI18nModule,
				ConfigModule.forRoot({ isGlobal: true }),
				MusicAuthModule,
				TestAdminRoutesModule,
				TestAppRoutesModule,
				NestJsRouterModule.register([
					{ path: "/admin", module: TestAdminRoutesModule },
					{ path: "/app", module: TestAppRoutesModule }
				])
			],
			controllers: [MusicHealthController],
			providers: [{ provide: EVENT_BUS, useClass: LogEventBusService }]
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

	it("GET /admin/overview and /admin/profile/list enforce login", async () => {
		await request(app.getHttpServer()).get("/admin/overview").expect(401)
		await request(app.getHttpServer()).get("/admin/profile/list").expect(401)

		const overview = await request(app.getHttpServer())
			.get("/admin/overview")
			.set(CONTEXT_HEADERS.USER_ID, "admin-1")
			.set(CONTEXT_HEADERS.USER_ROLES, "ADMIN")
			.expect(200)
		expect(overview.body).toEqual({ scope: "admin", userId: "admin-1" })

		const users = await request(app.getHttpServer())
			.get("/admin/profile/list")
			.set(CONTEXT_HEADERS.USER_ID, "admin-1")
			.expect(200)
		expect(users.body.data).toHaveLength(1)
	})

	it("App public and protected routes work via global APP_GUARD", async () => {
		const pub = await request(app.getHttpServer()).get("/app/home").expect(200)
		expect(pub.body).toEqual({ scope: "app", public: true })

		const profile = await request(app.getHttpServer())
			.get("/app/profile/user-1")
			.expect(200)
		expect(profile.body.data.userId).toBe("user-1")

		await request(app.getHttpServer()).get("/app/home/me").expect(401)
		await request(app.getHttpServer()).get("/app/profile/me").expect(401)

		const me = await request(app.getHttpServer())
			.get("/app/profile/me")
			.set(CONTEXT_HEADERS.USER_ID, "user-1")
			.expect(200)
		expect(me.body.data.userId).toBe("user-1")
	})
})
