import { ZodValidationPipe } from "@boilerplate/core"
import { BadRequestException, NotFoundException } from "@nestjs/common"
import { describe, expect, it, vi } from "vitest"
import { MusicUserAdminController } from "../apps/music-service/src/modules/profile/controllers/user.admin.controller"
import { MusicUserAppController } from "../apps/music-service/src/modules/profile/controllers/user.app.controller"
import {
	MusicUserAvatarPresignSchema,
	MusicUserListQuerySchema
} from "../apps/music-service/src/modules/profile/dtos/request/user.request.dto"
import {
	ENUM_MUSIC_AUDIO_QUALITY,
	ENUM_MUSIC_USER_STATUS
} from "../apps/music-service/src/modules/profile/enums/user.enum"
import { MusicUserParsePipe } from "../apps/music-service/src/modules/profile/pipes/user.parse.pipe"
import { MusicUserDoc } from "../apps/music-service/src/modules/profile/repository/entities/music-user.entity"
import { MusicUserService } from "../apps/music-service/src/modules/profile/services/user.service"

function createMockDoc(overrides: Partial<MusicUserDoc> = {}): MusicUserDoc {
	return {
		_id: "doc-1",
		userId: "u-123456789",
		nickname: "Alice",
		avatarKey: "avatars/alice.png",
		bio: "Hi",
		region: "CN",
		status: ENUM_MUSIC_USER_STATUS.NORMAL,
		tags: ["vip"],
		preferences: {
			audioQuality: ENUM_MUSIC_AUDIO_QUALITY.HIGH,
			language: "zh-cn",
			autoplay: false,
			favoriteGenres: ["pop"]
		},
		stats: {
			playlistCount: 2,
			likedTrackCount: 10,
			listenSeconds: 3600
		},
		createdAt: new Date("2026-01-01T00:00:00Z"),
		updatedAt: new Date("2026-01-02T00:00:00Z"),
		...overrides
	} as MusicUserDoc
}

function createRepoMock() {
	return {
		findAll: vi.fn(),
		getTotal: vi.fn(),
		findOne: vi.fn(),
		create: vi.fn(),
		save: vi.fn(async (doc: any) => doc),
		softDelete: vi.fn(async (doc: any) => doc)
	}
}

describe("music-service user module (100% coverage)", () => {
	it("covers MusicUserService CRUD, lazy upsert, and mappers", async () => {
		const repo = createRepoMock()
		const service = new MusicUserService(repo as any)
		const doc = createMockDoc()

		repo.findAll.mockResolvedValueOnce([doc])
		await expect(service.findAll({ status: "NORMAL" })).resolves.toEqual([doc])

		repo.getTotal.mockResolvedValueOnce(1)
		await expect(service.getTotal({})).resolves.toBe(1)

		repo.findOne.mockResolvedValueOnce(doc)
		await expect(service.getOrCreateByUserId("u-123456789")).resolves.toBe(doc)

		repo.findOne.mockResolvedValueOnce(null)
		repo.create.mockImplementationOnce(async (entity: any) => ({
			_id: "new-id",
			...entity
		}))
		const created = await service.getOrCreateByUserId("u-new-user")
		expect(created.userId).toBe("u-new-user")
		expect(created.nickname).toBe("Listener-u-new-")
		expect(created.status).toBe(ENUM_MUSIC_USER_STATUS.NORMAL)

		await service.updateProfile(doc, {
			nickname: "Bob",
			avatarKey: "avatars/bob.png",
			bio: "Bio",
			region: "US"
		})
		await service.updateProfile(doc, {})
		expect(doc.nickname).toBe("Bob")

		await service.updatePreferences(doc, {
			audioQuality: ENUM_MUSIC_AUDIO_QUALITY.LOSSLESS,
			language: "en",
			autoplay: true,
			favoriteGenres: ["jazz"]
		})
		await service.updatePreferences(doc, {})
		expect(doc.preferences.audioQuality).toBe(ENUM_MUSIC_AUDIO_QUALITY.LOSSLESS)

		await service.adminUpdate(doc, { tags: ["creator"] })
		await service.adminUpdate(doc, {})
		expect(doc.tags).toEqual(["creator"])

		await service.updateStatus(doc, ENUM_MUSIC_USER_STATUS.RESTRICTED)
		expect(doc.status).toBe(ENUM_MUSIC_USER_STATUS.RESTRICTED)

		await service.softDelete(doc)
		expect(repo.softDelete).toHaveBeenCalledWith(doc, undefined)

		const minimalDoc = createMockDoc({
			preferences: undefined as any,
			stats: undefined as any,
			tags: undefined as any
		})
		expect(service.mapPublicProfile(minimalDoc).stats).toEqual({
			playlistCount: 0,
			likedTrackCount: 0,
			listenSeconds: 0
		})
		expect(service.mapMe(minimalDoc).preferences).toEqual({
			audioQuality: ENUM_MUSIC_AUDIO_QUALITY.STANDARD,
			language: "zh-cn",
			autoplay: true,
			favoriteGenres: []
		})
		expect(service.mapAdmin(minimalDoc).tags).toEqual([])
		expect(service.mapAdminList([doc])).toHaveLength(1)
	})

	it("covers MusicUserParsePipe", async () => {
		const service = {
			findOneByUserId: vi.fn()
		}
		const pipe = new MusicUserParsePipe(service as any)
		const doc = createMockDoc()

		service.findOneByUserId.mockResolvedValueOnce(doc)
		await expect(pipe.transform("u-1")).resolves.toBe(doc)

		service.findOneByUserId.mockResolvedValueOnce(null)
		await expect(pipe.transform("missing")).rejects.toThrow(NotFoundException)
	})

	it("covers MusicUserAdminController endpoints", async () => {
		const repo = createRepoMock()
		const service = new MusicUserService(repo as any)
		const ctrl = new MusicUserAdminController(service)
		const doc = createMockDoc()

		repo.findAll.mockResolvedValue([doc])
		repo.getTotal.mockResolvedValueOnce(0)
		const emptyPage = await ctrl.list({})
		expect(emptyPage._pagination).toEqual({ total: 0, totalPage: 1 })

		repo.getTotal.mockResolvedValueOnce(25)
		const filtered = await ctrl.list({
			page: 2,
			perPage: 10,
			status: ENUM_MUSIC_USER_STATUS.NORMAL,
			search: "a.b"
		})
		expect(filtered._pagination).toEqual({ total: 25, totalPage: 3 })

		await expect(ctrl.get(doc)).resolves.toMatchObject({
			data: { userId: doc.userId }
		})
		await expect(
			ctrl.update(doc, { nickname: "Updated" })
		).resolves.toMatchObject({ data: { nickname: "Updated" } })
		await expect(
			ctrl.updateStatus(doc, { status: ENUM_MUSIC_USER_STATUS.BANNED })
		).resolves.toMatchObject({
			data: { status: ENUM_MUSIC_USER_STATUS.BANNED }
		})
		await expect(ctrl.delete(doc)).resolves.toBeUndefined()
	})

	it("covers MusicUserAppController endpoints", async () => {
		const repo = createRepoMock()
		const service = new MusicUserService(repo as any)
		const storage = {
			presignPutItem: vi.fn().mockResolvedValue({
				presignUrl: "https://s3.local/put",
				key: "k",
				expiredIn: 900,
				mime: "image/png",
				extension: "png"
			})
		}
		const ctrl = new MusicUserAppController(service, storage as any)
		const doc = createMockDoc()
		const req = { user: { userId: doc.userId } }

		repo.findOne.mockResolvedValue(doc)

		const pub = await ctrl.publicProfile(doc)
		expect((pub.data as any).preferences).toBeUndefined()
		expect((pub.data as any).status).toBeUndefined()

		await expect(ctrl.me(req)).resolves.toMatchObject({
			data: { userId: doc.userId }
		})
		await expect(ctrl.updateMe(req, { bio: "New Bio" })).resolves.toMatchObject(
			{ data: { bio: "New Bio" } }
		)

		await ctrl.avatarPresign(req, {
			contentType: "image/png",
			size: 1024,
			extension: ".png"
		})
		await ctrl.avatarPresign(req, {
			contentType: "image/jpeg",
			size: 512
		})
		expect(storage.presignPutItem).toHaveBeenCalledTimes(2)

		await expect(
			ctrl.updatePreferences(req, { autoplay: false })
		).resolves.toMatchObject({ data: { preferences: { autoplay: false } } })
		await expect(ctrl.stats(req)).resolves.toEqual({ data: doc.stats })
	})

	it("covers ZodValidationPipe with explicit schema and global APP_PIPE metatype mode", () => {
		const queryPipe = new ZodValidationPipe(MusicUserListQuerySchema)
		expect(queryPipe.transform({ page: "2", perPage: "10" })).toEqual({
			page: 2,
			perPage: 10
		})

		const presignPipe = new ZodValidationPipe(MusicUserAvatarPresignSchema)
		expect(() => presignPipe.transform({ contentType: "", size: 0 })).toThrow(
			BadRequestException
		)

		// Global APP_PIPE mode: reads static schema from metatype
		class SampleDto {
			static readonly schema = MusicUserAvatarPresignSchema
		}
		const globalPipe = new ZodValidationPipe()
		expect(
			globalPipe.transform(
				{ contentType: "image/png", size: 100 },
				{ type: "body", metatype: SampleDto }
			)
		).toEqual({ contentType: "image/png", size: 100 })
		expect(
			globalPipe.transform({ raw: true }, { type: "body", metatype: Object })
		).toEqual({ raw: true })
	})
})
