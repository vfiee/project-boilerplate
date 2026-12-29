import { DEFAULT_LANGUAGE } from "../../../contracts/src"
import { translateCommon } from "../i18n/i18n"
import { generateTraceId } from "../helper/utils"

export interface IDistributedLock {
	acquire(key: string, ttlMs: number): Promise<string | null>
	release(key: string, token: string): Promise<boolean>
	withLock<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T>
}

export interface IRedisLockClient {
	set(
		key: string,
		value: string,
		options?: { PX?: number; NX?: boolean }
	): Promise<string | null>
	eval(
		script: string,
		options: { keys: string[]; arguments: string[] }
	): Promise<unknown>
}

export const REDIS_RELEASE_LOCK_SCRIPT =
	"if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end"

interface ILockEntry {
	token: string
	expiresAt: number
}

export class InMemoryDistributedLock implements IDistributedLock {
	private readonly locks = new Map<string, ILockEntry>()

	async acquire(key: string, ttlMs: number): Promise<string | null> {
		const now = Date.now()
		// Lazily prune expired entries to prevent unbounded Map growth
		for (const [k, entry] of this.locks) {
			if (entry.expiresAt <= now) {
				this.locks.delete(k)
			}
		}
		const existing = this.locks.get(key)
		if (existing) {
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
			throw new Error(
				`${translateCommon("lockAcquireFailed", DEFAULT_LANGUAGE)}: ${key}`
			)
		}
		try {
			return await fn()
		} finally {
			await this.release(key, token)
		}
	}
}

export class RedisDistributedLock implements IDistributedLock {
	constructor(private readonly client: IRedisLockClient) {}

	async acquire(key: string, ttlMs: number): Promise<string | null> {
		const token = generateTraceId()
		const result = await this.client.set(key, token, { PX: ttlMs, NX: true })
		return result === "OK" ? token : null
	}

	async release(key: string, token: string): Promise<boolean> {
		const result = await this.client.eval(REDIS_RELEASE_LOCK_SCRIPT, {
			keys: [key],
			arguments: [token]
		})
		return result === 1
	}

	async withLock<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T> {
		const token = await this.acquire(key, ttlMs)
		if (!token) {
			throw new Error(
				`${translateCommon("lockAcquireFailed", DEFAULT_LANGUAGE)}: ${key}`
			)
		}
		try {
			return await fn()
		} finally {
			await this.release(key, token)
		}
	}
}
