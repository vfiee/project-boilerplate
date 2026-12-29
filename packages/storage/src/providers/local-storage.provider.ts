import { translateCommon } from "@boilerplate/core"
import { DEFAULT_LANGUAGE } from "@boilerplate/contracts"
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { randomUUID } from "crypto"
import { access, mkdir, stat, unlink, writeFile } from "fs/promises"
import { dirname, resolve, sep } from "path"
import {
	IStorageAbortMultipartInput,
	IStorageCompleteMultipartInput,
	IStorageCompleteMultipartResult,
	IStorageHeadResult,
	IStorageListPartsInput,
	IStorageMultipartInitInput,
	IStorageMultipartInitResult,
	IStoragePartInfo,
	IStoragePresignPartInput,
	IStoragePresignPartResult,
	IStoragePresignPutInput,
	IStoragePresignPutResult,
	IStorageProvider,
	IStorageUploadInput,
	IStorageUploadResult
} from "../interfaces/storage.provider.interface"

@Injectable()
export class LocalStorageProvider implements IStorageProvider {
	readonly driver = "local" as const
	private readonly baseDir: string
	private readonly baseUrl: string

	constructor(private readonly configService: ConfigService) {
		this.baseDir = resolve(
			this.configService.get<string>("storage.local.rootDir") ||
				resolve(process.cwd(), "uploads")
		)
		this.baseUrl = (
			this.configService.get<string>("storage.local.baseUrl") ||
			"http://127.0.0.1:3000/assets"
		).replace(/\/+$/, "")
	}

	private normalizeAndResolve(key: string): {
		normalizedKey: string
		fullPath: string
	} {
		if (!key || key.includes("\0")) {
			throw new Error(translateCommon("invalidStorageKey", DEFAULT_LANGUAGE))
		}
		const normalizedKey = key.replace(/\\/g, "/").replace(/^\/+/, "")
		const fullPath = resolve(this.baseDir, normalizedKey)
		const allowedPrefix = this.baseDir.endsWith(sep)
			? this.baseDir
			: `${this.baseDir}${sep}`
		if (!fullPath.startsWith(allowedPrefix)) {
			throw new Error(
				`${translateCommon("invalidStorageKey", DEFAULT_LANGUAGE)} (path traversal): ${key}`
			)
		}
		return { normalizedKey, fullPath }
	}

	async upload(input: IStorageUploadInput): Promise<IStorageUploadResult> {
		const { normalizedKey, fullPath } = this.normalizeAndResolve(input.key)
		await mkdir(dirname(fullPath), { recursive: true })

		const buf = Buffer.isBuffer(input.body)
			? input.body
			: Buffer.from(input.body)
		await writeFile(fullPath, buf)

		return {
			key: normalizedKey,
			url: `${this.baseUrl}/${normalizedKey}`,
			driver: this.driver,
			size: buf.byteLength,
			contentType: input.contentType
		}
	}

	async delete(key: string): Promise<void> {
		const { fullPath } = this.normalizeAndResolve(key)
		try {
			await unlink(fullPath)
		} catch (err: any) {
			if (err?.code !== "ENOENT") {
				throw err
			}
		}
	}

	async exists(key: string): Promise<boolean> {
		const { fullPath } = this.normalizeAndResolve(key)
		try {
			await access(fullPath)
			return true
		} catch {
			return false
		}
	}

	async headObject(key: string): Promise<IStorageHeadResult | null> {
		const { fullPath } = this.normalizeAndResolve(key)
		try {
			const info = await stat(fullPath)
			return {
				size: info.size
			}
		} catch {
			return null
		}
	}

	async getSignedUrl(key: string): Promise<string> {
		const { normalizedKey } = this.normalizeAndResolve(key)
		return `${this.baseUrl}/${normalizedKey}`
	}

	async presignPutItem(
		input: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult> {
		const { normalizedKey } = this.normalizeAndResolve(input.key)
		const extension = normalizedKey.includes(".")
			? normalizedKey.split(".").pop() || ""
			: ""
		return {
			presignUrl: `${this.baseUrl}/${normalizedKey}`,
			key: normalizedKey,
			expiredIn: input.expiresInSeconds ?? 900,
			mime: input.contentType,
			extension
		}
	}

	async createMultipartUpload(
		input: IStorageMultipartInitInput
	): Promise<IStorageMultipartInitResult> {
		const { normalizedKey } = this.normalizeAndResolve(input.key)
		return {
			uploadId: `local-${randomUUID()}`,
			key: normalizedKey
		}
	}

	async presignUploadPart(
		input: IStoragePresignPartInput
	): Promise<IStoragePresignPartResult> {
		const { normalizedKey } = this.normalizeAndResolve(input.key)
		return {
			partNumber: input.partNumber,
			uploadUrl: `${this.baseUrl}/${normalizedKey}?uploadId=${encodeURIComponent(input.uploadId)}&partNumber=${input.partNumber}`,
			expiredIn: input.expiresInSeconds ?? 900
		}
	}

	async listParts(_input: IStorageListPartsInput): Promise<IStoragePartInfo[]> {
		return []
	}

	async completeMultipartUpload(
		input: IStorageCompleteMultipartInput
	): Promise<IStorageCompleteMultipartResult> {
		const { normalizedKey } = this.normalizeAndResolve(input.key)
		return {
			key: normalizedKey,
			etag: `local-${input.parts.length}`
		}
	}

	async abortMultipartUpload(
		_input: IStorageAbortMultipartInput
	): Promise<void> {
		return
	}
}
