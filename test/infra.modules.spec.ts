import { ConfigService } from "@nestjs/config"
import { mkdtempSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { LocalStorageProvider, StorageService } from "@boilerplate/storage"
import {
	LogMailProvider,
	MailService,
	LogSmsProvider,
	SmsService
} from "@boilerplate/notify"

describe("Generic infrastructure modules (100% coverage)", () => {
	let tempDir: string

	beforeEach(() => {
		tempDir = mkdtempSync(join(tmpdir(), "nestjs-bp-storage-"))
	})

	afterEach(() => {
		rmSync(tempDir, { recursive: true, force: true })
	})

	it("covers LocalStorageProvider and StorageService including defaults and binary body", async () => {
		const config = {
			get: (key: string) => {
				if (key === "storage.local.rootDir") return tempDir
				if (key === "storage.local.baseUrl")
					return "http://127.0.0.1:7005/assets"
				return undefined
			}
		} as unknown as ConfigService

		const storage = new StorageService(new LocalStorageProvider(config))
		expect(storage.getDriver()).toBe("local")

		const uploaded = await storage.upload({
			key: "/avatars/test.txt",
			body: "hello world",
			contentType: "text/plain"
		})
		expect(uploaded.url).toBe("http://127.0.0.1:7005/assets/avatars/test.txt")
		await expect(storage.exists("avatars/test.txt")).resolves.toBe(true)
		await expect(storage.getSignedUrl("/avatars/test.txt", 60)).resolves.toBe(
			"http://127.0.0.1:7005/assets/avatars/test.txt"
		)

		const presign1 = await storage.presignPutItem({
			key: "/avatars/photo.png",
			size: 1024,
			contentType: "image/png",
			expiresInSeconds: 120
		})
		expect(presign1).toEqual({
			presignUrl: "http://127.0.0.1:7005/assets/avatars/photo.png",
			key: "avatars/photo.png",
			expiredIn: 120,
			mime: "image/png",
			extension: "png"
		})

		const presign2 = await storage.presignPutItem({
			key: "avatars/noext",
			size: 512,
			contentType: "image/jpeg"
		})
		expect(presign2.expiredIn).toBe(900)
		expect(presign2.extension).toBe("")

		const presign3 = await storage.presignPutItem({
			key: "avatars/trailing.",
			size: 256,
			contentType: "image/webp"
		})
		expect(presign3.extension).toBe("")

		const bin = await storage.upload({
			key: "avatars/bin.dat",
			body: Buffer.from([1, 2, 3])
		})
		expect(bin.size).toBe(3)

		await storage.delete("avatars/test.txt")
		await storage.delete("avatars/missing.txt")
		await expect(storage.exists("avatars/test.txt")).resolves.toBe(false)
		// Deleting a non-empty directory triggers a non-ENOENT error (EISDIR/EPERM)
		await expect(storage.delete("avatars")).rejects.toThrow()

		// Path traversal & invalid key guards
		await expect(storage.upload({ key: "", body: "x" })).rejects.toThrow(
			/无效的存储路径键/
		)
		await expect(storage.upload({ key: "a\0b", body: "x" })).rejects.toThrow(
			/无效的存储路径键/
		)
		await expect(
			storage.upload({ key: "../../escape.txt", body: "x" })
		).rejects.toThrow(/path traversal/)
		await expect(storage.delete("../escape.txt")).rejects.toThrow(
			/path traversal/
		)
		await expect(storage.exists("../escape.txt")).rejects.toThrow(
			/path traversal/
		)
		await expect(
			storage.presignPutItem({
				key: "../escape.txt",
				size: 10,
				contentType: "text/plain"
			})
		).rejects.toThrow(/path traversal/)

		// Root dir with trailing separator branch
		const { sep } = await import("path")
		const slashProvider = new LocalStorageProvider({
			get: (k: string) => (k === "storage.local.rootDir" ? sep : undefined)
		} as unknown as ConfigService)
		await expect(slashProvider.getSignedUrl("a/b.txt")).resolves.toContain(
			"/a/b.txt"
		)

		const defaultProvider = new LocalStorageProvider({
			get: () => undefined
		} as unknown as ConfigService)
		expect(defaultProvider.driver).toBe("local")

		// HeadObject & Multipart upload stubs on LocalStorageProvider
		const headFile = await storage.upload({
			key: "avatars/head.txt",
			body: "12345"
		})
		await expect(storage.headObject(headFile.key)).resolves.toEqual({
			size: 5
		})
		await expect(storage.headObject("avatars/nope.txt")).resolves.toBeNull()
		const mpInit = await storage.createMultipartUpload({
			key: "video/big.mp4",
			contentType: "video/mp4"
		})
		expect(mpInit.uploadId).toMatch(/^local-/)
		const mpPart = await storage.presignUploadPart({
			key: mpInit.key,
			uploadId: mpInit.uploadId,
			partNumber: 1
		})
		expect(mpPart.expiredIn).toBe(900)
		const mpPartCustom = await storage.presignUploadPart({
			key: mpInit.key,
			uploadId: mpInit.uploadId,
			partNumber: 2,
			expiresInSeconds: 120
		})
		expect(mpPartCustom.expiredIn).toBe(120)
		await expect(
			storage.listParts({ key: mpInit.key, uploadId: mpInit.uploadId })
		).resolves.toEqual([])
		await expect(
			storage.completeMultipartUpload({
				key: mpInit.key,
				uploadId: mpInit.uploadId,
				parts: [{ partNumber: 1, etag: "e1" }]
			})
		).resolves.toEqual({ key: "video/big.mp4", etag: "local-1" })
		await expect(
			storage.abortMultipartUpload({
				key: mpInit.key,
				uploadId: mpInit.uploadId
			})
		).resolves.toBeUndefined()
	})

	it("covers LogMailProvider and MailService", async () => {
		const mail = new MailService(new LogMailProvider())
		expect(mail.getProvider()).toBe("log")

		const r1 = await mail.send({
			to: "user@example.com",
			subject: "Welcome",
			text: "Hello!"
		})
		expect(r1.accepted).toBe(true)

		const r2 = await mail.send({
			to: ["a@example.com", "b@example.com"],
			subject: "Batch",
			template: "welcome"
		})
		expect(r2.provider).toBe("log")
	})

	it("covers LogSmsProvider and SmsService", async () => {
		const sms = new SmsService(new LogSmsProvider())
		expect(sms.getProvider()).toBe("log")

		const single = await sms.send({
			to: "+8613800000000",
			content: "OTP: 123456",
			templateId: "tpl-1"
		})
		expect(single.accepted).toBe(true)

		const results = await sms.sendBatch([
			{ to: "+8613800000000", content: "OTP: 123456" },
			{ to: "+8613900000000", content: "OTP: 654321" }
		])
		expect(results).toHaveLength(2)
	})
})
