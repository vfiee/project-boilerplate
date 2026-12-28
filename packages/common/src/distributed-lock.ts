import { generateTraceId } from "./utils"

export interface IDistributedLock {
	acquire(key: string, ttlMs: number): Promise<string | null>
	release(key: string, token: string): Promise<boolean>
	withLock<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T>
}

interface ILockEntry {
	token: string
	expiresAt: number
}

export class InMemoryDistributedLock implements IDistributedLock {
	private readonly locks = new Map<string, ILockEntry>()

	async acquire(key: string, ttlMs: number): Promise<string | null> {
		const now = Date.now()
		const existing = this.locks.get(key)
		if (existing && existing.expiresAt > now) {
			return null
		}
		const token = generateTraceId()
		this.locks.set(key, { token, expiresAt: now + ttlMs })
		return token
	}

	async release(key: string, token: string): Promise<boolean> {
		const existing = this.locks.get(key)
		if (!existing || existing.token !== token) {
			return false
		}
		this.locks.delete(key)
		return true
	}

	async withLock<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T> {
		const token = await this.acquire(key, ttlMs)
		if (!token) {
			throw new Error(`Failed to acquire lock for key: ${key}`)
		}
		try {
			return await fn()
		} finally {
			await this.release(key, token)
		}
	}
}
