import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "fs"
import { dirname, join } from "path"
import {
	IStoragePresignPutInput,
	IStoragePresignPutResult,
	IStorageProvider,
	IStorageUploadInput,
	IStorageUploadResult
} from "src/modules/storage/interfaces/storage.provider.interface"

@Injectable()
export class LocalStorageProvider implements IStorageProvider {
	readonly driver = "local" as const
	private readonly baseDir: string
	private readonly baseUrl: string

	constructor(private readonly configService: ConfigService) {
		this.baseDir =
			this.configService.get<string>("storage.local.rootDir") ||
			join(process.cwd(), "uploads")
		this.baseUrl =
			this.configService.get<string>("storage.local.baseUrl") ||
			"http://127.0.0.1:3000/assets"
	}

	async upload(input: IStorageUploadInput): Promise<IStorageUploadResult> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const fullPath = join(this.baseDir, normalizedKey)
		mkdirSync(dirname(fullPath), { recursive: true })

		const buf =
			typeof input.body === "string"
				? Buffer.from(input.body)
				: Buffer.from(input.body)
		writeFileSync(fullPath, buf)

		return {
			key: normalizedKey,
			url: `${this.baseUrl.replace(/\/+$/, "")}/${normalizedKey}`,
			driver: this.driver,
			size: buf.byteLength,
			contentType: input.contentType
		}
	}

	async delete(key: string): Promise<void> {
		const fullPath = join(this.baseDir, key.replace(/^\/+/, ""))
		if (existsSync(fullPath)) {
			unlinkSync(fullPath)
		}
	}

	async exists(key: string): Promise<boolean> {
		return existsSync(join(this.baseDir, key.replace(/^\/+/, "")))
	}

	async getSignedUrl(key: string): Promise<string> {
		return `${this.baseUrl.replace(/\/+$/, "")}/${key.replace(/^\/+/, "")}`
	}

	async presignPutItem(
		input: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const extension = normalizedKey.includes(".")
			? normalizedKey.split(".").pop() || ""
			: ""
		return {
			presignUrl: `${this.baseUrl.replace(/\/+$/, "")}/${normalizedKey}`,
			key: normalizedKey,
			expiredIn: input.expiresInSeconds ?? 900,
			mime: input.contentType,
			extension
		}
	}
}
