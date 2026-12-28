import { ConfigService } from "@nestjs/config"
import { mkdtempSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { LocalStorageProvider } from "src/modules/storage/providers/local-storage.provider"
import { StorageService } from "src/modules/storage/services/storage.service"
import { LogMailProvider } from "src/modules/mail/providers/log-mail.provider"
import { MailService } from "src/modules/mail/services/mail.service"
import { LogMessagingProvider } from "src/modules/messaging/providers/log-messaging.provider"
import { MessagingService } from "src/modules/messaging/services/messaging.service"

describe("Generic infrastructure modules (storage / mail / messaging)", () => {
	let tempDir: string

	beforeEach(() => {
		tempDir = mkdtempSync(join(tmpdir(), "nestjs-bp-storage-"))
	})

	afterEach(() => {
		rmSync(tempDir, { recursive: true, force: true })
	})

	it("uploads, checks existence, generates url, and deletes with LocalStorageProvider", async () => {
		const config = {
			get: (key: string) => {
				if (key === "storage.local.rootDir") return tempDir
				if (key === "storage.local.baseUrl") return "http://localhost:3000/assets"
				return undefined
			}
		} as unknown as ConfigService

		const storage = new StorageService(new LocalStorageProvider(config))
		const uploaded = await storage.upload({
			key: "avatars/test.txt",
			body: "hello world",
			contentType: "text/plain"
		})

		expect(uploaded.driver).toBe("local")
		expect(uploaded.url).toBe("http://localhost:3000/assets/avatars/test.txt")
		await expect(storage.exists("avatars/test.txt")).resolves.toBe(true)

		await storage.delete("avatars/test.txt")
		await expect(storage.exists("avatars/test.txt")).resolves.toBe(false)
	})

	it("sends email via LogMailProvider", async () => {
		const mail = new MailService(new LogMailProvider())
		const result = await mail.send({
			to: "user@example.com",
			subject: "Welcome",
			text: "Hello!"
		})

		expect(result.accepted).toBe(true)
		expect(result.provider).toBe("log")
	})

	it("sends SMS/message batch via LogMessagingProvider", async () => {
		const messaging = new MessagingService(new LogMessagingProvider())
		const results = await messaging.sendBatch([
			{ to: "+8613800000000", content: "OTP: 123456" },
			{ to: "+8613900000000", content: "OTP: 654321" }
		])

		expect(results).toHaveLength(2)
		expect(results.every(r => r.accepted && r.provider === "log")).toBe(true)
	})
})
