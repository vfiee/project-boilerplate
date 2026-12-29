export interface IIdempotencyStore {
	has(key: string): Promise<boolean>
	set(key: string, ttlMs: number): Promise<void>
	delete(key: string): Promise<void>
	executeOnce<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T | null>
}

export interface IRedisIdempotencyClient {
	exists(key: string): Promise<number>
	set(
		key: string,
		value: string,
		options?: { PX?: number; NX?: boolean }
	): Promise<unknown>
	del(key: string): Promise<unknown>
}

export class InMemoryIdempotencyStore implements IIdempotencyStore {
	private readonly entries = new Map<string, number>()

	async has(key: string): Promise<boolean> {
		const expiresAt = this.entries.get(key)
		if (expiresAt === undefined) return false
		if (expiresAt <= Date.now()) {
			this.entries.delete(key)
			return false
		}
		return true
	}

	async set(key: string, ttlMs: number): Promise<void> {
		this.entries.set(key, Date.now() + ttlMs)
	}

	async delete(key: string): Promise<void> {
		this.entries.delete(key)
	}

	async executeOnce<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T | null> {
		const now = Date.now()
		const existing = this.entries.get(key)
		if (existing !== undefined && existing > now) {
			return null
		}
		// Synchronously claim the slot before awaiting fn() to prevent races
		this.entries.set(key, now + ttlMs)
		try {
			return await fn()
		} catch (err) {
			this.entries.delete(key)
			throw err
		}
	}
}

export class RedisIdempotencyStore implements IIdempotencyStore {
	constructor(private readonly client: IRedisIdempotencyClient) {}

	async has(key: string): Promise<boolean> {
		return (await this.client.exists(key)) > 0
	}

	async set(key: string, ttlMs: number): Promise<void> {
		await this.client.set(key, "1", { PX: ttlMs })
	}

	async delete(key: string): Promise<void> {
		await this.client.del(key)
	}

	async executeOnce<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T | null> {
		// Atomically claim the key with SET NX PX before executing fn()
		const claimed = await this.client.set(key, "1", { PX: ttlMs, NX: true })
		if (claimed !== "OK") {
			return null
		}
		try {
			return await fn()
		} catch (err) {
			await this.client.del(key)
			throw err
		}
	}
}
