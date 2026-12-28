import { Injectable } from "@nestjs/common"
import { createCipheriv, createDecipheriv, createHash } from "crypto"
import { IHelperEncryptionService } from "src/common/helper/interfaces/helper.encryption-service.interface"

function deriveKey(key: string): Buffer {
	return createHash("sha256").update(key, "utf8").digest()
}

function deriveIv(iv: string): Buffer {
	const raw = Buffer.from(iv, "utf8")
	if (raw.length === 16) return raw
	const buf = Buffer.alloc(16)
	raw.copy(buf, 0, 0, Math.min(raw.length, 16))
	return buf
}

@Injectable()
export class HelperEncryptionService implements IHelperEncryptionService {
	base64Encrypt(data: string): string {
		const buff: Buffer = Buffer.from(data, "utf8")
		return buff.toString("base64")
	}

	base64Decrypt(data: string): string {
		const buff: Buffer = Buffer.from(data, "base64")
		return buff.toString("utf8")
	}

	base64Compare(basicToken1: string, basicToken2: string): boolean {
		return basicToken1 === basicToken2
	}

	aes256Encrypt<T = Record<string, any>>(
		data: T,
		key: string,
		iv: string
	): string {
		const cipher = createCipheriv(
			"aes-256-cbc",
			deriveKey(key),
			deriveIv(iv)
		)
		const encrypted = Buffer.concat([
			cipher.update(JSON.stringify(data), "utf8"),
			cipher.final()
		])
		return encrypted.toString("base64")
	}

	aes256Decrypt<T = Record<string, any>>(
		encrypted: string,
		key: string,
		iv: string
	): T {
		const decipher = createDecipheriv(
			"aes-256-cbc",
			deriveKey(key),
			deriveIv(iv)
		)
		const decrypted = Buffer.concat([
			decipher.update(Buffer.from(encrypted, "base64")),
			decipher.final()
		])
		return JSON.parse(decrypted.toString("utf8"))
	}

	aes256Compare(aes1: string, aes2: string): boolean {
		return aes1 === aes2
	}
}
