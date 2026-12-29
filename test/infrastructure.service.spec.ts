import { ConfigService } from "@nestjs/config"
import { describe, expect, it, vi } from "vitest"
import {
	LogMailProvider,
	LogSmsProvider,
	MailService,
	SmsService
} from "@boilerplate/notify"
import { StorageFileService } from "../apps/infrastructure-service/src/modules/storage/services/storage-file.service"
import {
	ENUM_STORAGE_ACCESS,
	ENUM_STORAGE_BIZ,
	ENUM_STORAGE_FILE_STATUS
} from "../apps/infrastructure-service/src/modules/storage/enums/storage.enum"
import {
	maskEmail,
	maskPhone,
	NotificationLogService
} from "../apps/infrastructure-service/src/modules/notification-log/services/notification-log.service"
import { ENUM_NOTIFICATION_CHANNEL } from "../apps/infrastructure-service/src/modules/notification-log/repository/entities/notification-log.entity"
import { EmailDispatchService } from "../apps/infrastructure-service/src/modules/email/services/email-dispatch.service"
import { SmsDispatchService } from "../apps/infrastructure-service/src/modules/sms/services/sms-dispatch.service"
import { HealthSystemController } from "../apps/infrastructure-service/src/modules/health/controllers/health.system.controller"

describe("infrastructure-service unit tests", () => {
	const makeStorageFileService = () => {
		const docs = new Map<string, any>()
		let seq = 1
		const repo = {
			findOne: vi.fn(async (q: any) => {
				for (const d of docs.values()) {
					if (q.sha256 && d.sha256 === q.sha256 && d.status === q.status) {
						return d
					}
				}
				return null
			}),
			findOneById: vi.fn(async (id: string) => docs.get(id) ?? null),
			findAll: vi.fn(async (q: any) => {
				const ids: string[] = q._id?.$in ?? []
				return ids.map(id => docs.get(id)).filter(Boolean)
			}),
			create: vi.fn(async (entity: any) => {
				const doc = { ...entity, _id: `file-${seq++}` }
				docs.set(doc._id, doc)
				return doc
			}),
			save: vi.fn(async (doc: any) => {
				docs.set(doc._id, doc)
				return doc
			}),
			softDelete: vi.fn(async (doc: any) => {
				doc.deleted = true
				docs.set(doc._id, doc)
				return doc
			})
		}
		const storage = {
			getDriver: vi.fn(() => "s3" as const),
			presignPutItem: vi.fn(async (input: any) => ({
				presignUrl: `https://s3.test/${input.key}`,
				key: input.key,
				expiredIn: input.expiresInSeconds ?? 600,
				mime: input.contentType,
				extension: "png"
			})),
			headObject: vi.fn(async () => ({ size: 1024, etag: "etag-1" })),
			getSignedUrl: vi.fn(async (key: string) => `https://signed.test/${key}`),
			createMultipartUpload: vi.fn(async (input: any) => ({
				uploadId: "up-1",
				key: input.key
			})),
			presignUploadPart: vi.fn(async (input: any) => ({
				partNumber: input.partNumber,
				uploadUrl: `https://s3.test/${input.key}?part=${input.partNumber}`,
				expiredIn: 600
			})),
			listParts: vi.fn(async () => [
				{ partNumber: 1, etag: "p1", size: 5 * 1024 * 1024 }
			]),
			completeMultipartUpload: vi.fn(async (input: any) => ({
				key: input.key,
				etag: "mp-etag"
			})),
			abortMultipartUpload: vi.fn(async () => undefined)
		}
		const config = {
			get: (key: string) => {
				if (key === "infrastructureStorage.cdnBaseUrl")
					return "https://cdn.test"
				if (key === "storage.s3.bucket") return "test-bucket"
				return undefined
			}
		} as unknown as ConfigService

		return {
			service: new StorageFileService(repo as any, storage as any, config),
			repo,
			storage
		}
	}

	it("handles presign, complete, sha256 check, multipart lifecycle, URLs, and softDelete", async () => {
		const { service } = makeStorageFileService()

		const miss = await service.check("u1", {
			biz: ENUM_STORAGE_BIZ.AVATAR,
			filename: "a.png",
			size: 1024,
			mime: "image/png",
			sha256: "a".repeat(32)
		})
		expect(miss.exists).toBe(false)
		expect(miss.recommendedMode).toBe("presign")

		const pre = await service.presign("u1", {
			biz: ENUM_STORAGE_BIZ.AVATAR,
			filename: "a.png",
			size: 1024,
			mime: "image/png",
			sha256: "a".repeat(32)
		})
		expect(pre.instant).toBe(false)

		const done = await service.completePresign("u1", pre.fileId!)
		expect(done.status).toBe(ENUM_STORAGE_FILE_STATUS.READY)
		expect(done.url).toContain("https://cdn.test/public/avatar/u1/")

		const hit = await service.check("u2", {
			biz: ENUM_STORAGE_BIZ.AVATAR,
			filename: "a.png",
			size: 1024,
			mime: "image/png",
			sha256: "a".repeat(32)
		})
		expect(hit.exists).toBe(true)

		await expect(service.completePresign("u2", pre.fileId!)).rejects.toThrow(
			/Forbidden/
		)

		const mp = await service.initMultipart("u1", {
			biz: ENUM_STORAGE_BIZ.VIDEO,
			filename: "big.mp4",
			size: 30 * 1024 * 1024,
			mime: "video/mp4"
		})
		expect(mp.totalParts).toBe(6)

		const partsPre = await service.presignParts("u1", {
			fileId: mp.fileId!,
			partNumbers: [1, 2]
		})
		expect(partsPre.parts).toHaveLength(2)

		const listed = await service.listParts("u1", mp.fileId!)
		expect(listed.parts).toHaveLength(1)

		const mpDone = await service.completeMultipart("u1", {
			fileId: mp.fileId!,
			parts: [{ partNumber: 1, etag: "p1" }]
		})
		expect(mpDone.status).toBe(ENUM_STORAGE_FILE_STATUS.READY)
		expect(mpDone.url).toContain("https://signed.test/private/video/u1/")

		const meta = await service.getFile("u1", mp.fileId!)
		expect(meta.access).toBe(ENUM_STORAGE_ACCESS.PRIVATE)
		await expect(service.getFileUrl("u2", mp.fileId!)).rejects.toThrow(
			/Forbidden/
		)

		const batch = await service.batchGetUrls("u2", [pre.fileId!, mp.fileId!])
		expect(batch.items).toHaveLength(1)

		const aborted = await service.abortMultipart("u1", { fileId: mp.fileId! })
		expect(aborted.status).toBe(ENUM_STORAGE_FILE_STATUS.ABORTED)

		const deleted = await service.softDelete("u1", pre.fileId!)
		expect(deleted.deleted).toBe(true)
	})

	it("handles email, sms dispatchers, logs masking, rate limit, and health probe", async () => {
		expect(maskEmail("alice@example.com")).toBe("al***@example.com")
		expect(maskPhone("+8613800000000")).toBe("+86****0000")

		const logs = new Map<string, any>()
		let logSeq = 1
		const logRepo = {
			create: vi.fn(async (entity: any) => {
				const doc = { ...entity, _id: `log-${logSeq++}`, createdAt: new Date() }
				logs.set(doc._id, doc)
				return doc
			}),
			findAll: vi.fn(async (find: any) =>
				[...logs.values()].filter(l => l.channel === find.channel)
			),
			getTotal: vi.fn(
				async (find: any) =>
					[...logs.values()].filter(l => l.channel === find.channel).length
			),
			findOne: vi.fn(async (find: any) => {
				const d = logs.get(find._id)
				return d && d.channel === find.channel ? d : null
			})
		}
		const logService = new NotificationLogService(logRepo as any)

		const email = new EmailDispatchService(
			new MailService(new LogMailProvider()),
			logService
		)
		expect(email.listTemplates().items.length).toBeGreaterThan(0)
		const mailRes = await email.send({
			to: "test@example.com",
			subject: "Hi",
			text: "Hello"
		})
		expect(mailRes.status).toBe("SENT")
		const tplRes = await email.sendTemplate({
			to: "test@example.com",
			template: "welcome",
			variables: { name: "Test" }
		})
		expect(tplRes.channel).toBe("email")
		const emailLogs = await email.listLogs({ page: 1, perPage: 10 })
		expect(emailLogs.data).toHaveLength(2)
		expect(emailLogs.data[0].recipientMasked).toBe("te***@example.com")
		await expect(email.getLog(mailRes.logId)).resolves.toMatchObject({
			id: mailRes.logId
		})

		const smsConfig = {
			get: (k: string) => {
				if (k === "sms.cooldownSeconds") return 60
				if (k === "sms.dailyLimit") return 2
				return undefined
			}
		} as unknown as ConfigService
		const sms = new SmsDispatchService(
			new SmsService(new LogSmsProvider()),
			logService,
			smsConfig
		)
		expect(sms.listTemplates().items.length).toBeGreaterThan(0)
		const smsRes = await sms.sendCode({
			phone: "+8613800000000",
			scene: "login",
			code: "123456"
		})
		expect(smsRes.status).toBe("SENT")
		// Immediate retry hits 60s cooldown (429)
		await expect(
			sms.sendCode({
				phone: "+8613800000000",
				scene: "login",
				code: "654321"
			})
		).rejects.toThrow(/SMS rate limit/)
		const smsLogs = await logService.list(ENUM_NOTIFICATION_CHANNEL.SMS, {})
		expect(smsLogs.data).toHaveLength(2)

		const health = new HealthSystemController()
		expect(health.live().status).toBe("ok")
		expect(health.ready().service).toBe("infrastructure-service")
	})
})
