export interface IIdempotencyStore {
	has(key: string): Promise<boolean>
	set(key: string, ttlMs: number): Promise<void>
	executeOnce<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T | null>
}

export interface IRedisIdempotencyClient {
	exists(key: string): Promise<number>
	set(key: string, value: string, options?: { PX?: number }): Promise<unknown>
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

	async executeOnce<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T | null> {
		if (await this.has(key)) {
			return null
		}
		const result = await fn()
		await this.set(key, ttlMs)
		return result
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

	async executeOnce<T>(
		key: string,
		ttlMs: number,
		fn: () => Promise<T>
	): Promise<T | null> {
		if (await this.has(key)) {
			return null
		}
		const result = await fn()
		await this.set(key, ttlMs)
		return result
	}
}
