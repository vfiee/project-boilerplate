import { ConfigService } from "@nestjs/config"
import { describe, expect, it, vi } from "vitest"
import {
	DEFAULT_QUERY_TIMEOUT_MS,
	DatabaseEntity,
	DatabaseHelperQueryContain,
	DatabaseOptionService,
	DatabaseProp,
	DatabaseSchema,
	DatabaseService,
	InjectDatabaseConnection,
	InjectDatabaseModel,
	escapeRegex,
	getDuplicateKeyFields,
	isDuplicateKeyError,
	sanitizeMongoFilter
} from "@boilerplate/database"

describe("packages/database (100% coverage)", () => {
	it("escapes regex metacharacters and prevents ReDoS/syntax crash", () => {
		expect(escapeRegex("(a+)+$")).toBe("\\(a\\+\\)\\+\\$")
		expect(DEFAULT_QUERY_TIMEOUT_MS).toBe(10_000)

		const q1 = DatabaseHelperQueryContain("name", "(unclosed")
		expect(q1.name.$regex.test("(unclosed")).toBe(true)
		expect(q1.name.$options).toBe("i")

		const q2 = DatabaseHelperQueryContain("name", "a.b", { fullWord: true })
		expect(q2.name.$regex.test("say a.b now")).toBe(true)
		expect(q2.name.$regex.test("axb")).toBe(false)
	})

	it("sanitizes dangerous Mongo operators and prototype-pollution keys", () => {
		expect(sanitizeMongoFilter(null)).toBeNull()
		expect(sanitizeMongoFilter("ok")).toBe("ok")
		const now = new Date()
		expect(sanitizeMongoFilter(now)).toBe(now)
		const re = /abc/
		expect(sanitizeMongoFilter(re)).toBe(re)

		const dirty = JSON.parse(
			'{"name":"ok","$where":"sleep(1000)","__proto__":{"polluted":true},"nested":[{"$function":"x","safe":1}]}'
		)
		const clean = sanitizeMongoFilter(dirty) as Record<string, any>
		expect(clean).toEqual({ name: "ok", nested: [{ safe: 1 }] })
	})

	it("detects Mongo duplicate key errors and extracts offending fields", () => {
		expect(isDuplicateKeyError(null)).toBe(false)
		expect(isDuplicateKeyError({ code: 500 })).toBe(false)
		expect(isDuplicateKeyError({ code: 11000 })).toBe(true)

		expect(getDuplicateKeyFields({ code: 500 })).toEqual([])
		expect(
			getDuplicateKeyFields({ code: 11000, keyPattern: { email: 1 } })
		).toEqual(["email"])
		expect(
			getDuplicateKeyFields({ code: 11000, keyValue: { username: "bob" } })
		).toEqual(["username"])
		expect(getDuplicateKeyFields({ code: 11000 })).toEqual([])
	})

	it("respects DatabaseEntity timestamps option and builds schemas", () => {
		@DatabaseEntity()
		class DefaultEntity {
			@DatabaseProp({ type: String })
			name: string
		}

		@DatabaseEntity({ timestamps: false })
		class NoTsEntity {
			@DatabaseProp({ type: String })
			name: string
		}

		const s1: any = DatabaseSchema(DefaultEntity)
		const s2: any = DatabaseSchema(NoTsEntity)
		expect(s1.options.timestamps).toEqual({
			createdAt: "createdAt",
			updatedAt: "updatedAt"
		})
		expect(s2.options.timestamps).toBe(false)
		expect(typeof InjectDatabaseConnection()).toBe("function")
		expect(typeof InjectDatabaseConnection("custom")).toBe("function")
		expect(typeof InjectDatabaseModel(DefaultEntity)).toBe("function")
		expect(typeof InjectDatabaseModel(DefaultEntity, "custom")).toBe("function")
	})

	it("covers DatabaseService transactions (finally + withTransaction) and filters", async () => {
		const session = {
			startTransaction: vi.fn(),
			commitTransaction: vi.fn().mockResolvedValue(undefined),
			abortTransaction: vi.fn().mockResolvedValue(undefined),
			endSession: vi.fn().mockResolvedValue(undefined)
		}
		const conn = {
			startSession: vi.fn().mockResolvedValue(session)
		}
		const svc = new DatabaseService(conn as any)

		const s = await svc.createTransaction()
		expect(s).toBe(session)
		await svc.commitTransaction(s as any)
		expect(session.endSession).toHaveBeenCalledTimes(1)

		session.commitTransaction.mockRejectedValueOnce(new Error("commit fail"))
		await expect(svc.commitTransaction(s as any)).rejects.toThrow("commit fail")
		expect(session.endSession).toHaveBeenCalledTimes(2)

		await svc.abortTransaction(s as any)
		expect(session.endSession).toHaveBeenCalledTimes(3)

		session.abortTransaction.mockRejectedValueOnce(new Error("abort fail"))
		await expect(svc.abortTransaction(s as any)).rejects.toThrow("abort fail")
		expect(session.endSession).toHaveBeenCalledTimes(4)

		await expect(svc.withTransaction(async () => "ok")).resolves.toBe("ok")
		await expect(
			svc.withTransaction(async () => {
				throw new Error("tx boom")
			})
		).rejects.toThrow("tx boom")

		expect(svc.filterEqual("a", 1)).toEqual({ a: { $eq: 1 } })
		expect(svc.filterNotEqual("a", 1)).toEqual({ a: { $ne: 1 } })
		expect(svc.filterContain("a", "hi").a.$options).toBe("i")
		expect(svc.filterContainFullMatch("a", "hi").a.$options).toBe("i")
		expect(svc.filterIn("a", [1, 2])).toEqual({ a: { $in: [1, 2] } })
		expect(svc.filterNin("a", [1])).toEqual({ a: { $nin: [1] } })
		expect(svc.filterExists("a")).toEqual({ a: { $exists: true } })
		expect(svc.filterExists("a", false)).toEqual({ a: { $exists: false } })
		expect(svc.filterAnd([{ a: 1 }])).toEqual({ $and: [{ a: 1 }] })
		expect(svc.filterOr([{ a: 1 }])).toEqual({ $or: [{ a: 1 }] })
		const d1 = new Date("2025-01-01")
		const d2 = new Date("2025-01-02")
		expect(svc.filterDateBetween("at", "at", d1, d2)).toEqual({
			at: { $gte: d1, $lte: d2 }
		})
		expect(svc.filterDateBetween("start", "end", d1, d2)).toEqual({
			start: { $gte: d1 },
			end: { $lte: d2 }
		})
		expect(svc.filterLte("a", 5)).toEqual({ a: { $lte: 5 } })
		expect(svc.filterGte("a", 1)).toEqual({ a: { $gte: 1 } })
		expect(svc.aggregateIncrement("n", 2)).toEqual({ $inc: { n: 2 } })
	})

	it("validates DatabaseOptionService URL and configures migration/production options", () => {
		const emptyCfg = {
			get: () => undefined
		} as unknown as ConfigService
		expect(() => new DatabaseOptionService(emptyCfg).createOptions()).toThrow(
			/database\.url/
		)

		const prodCfg = {
			get: (k: string) =>
				({
					"app.env": "production",
					"app.name": "id",
					"database.url": "mongodb://127.0.0.1/test",
					"database.debug": false
				})[k]
		} as unknown as ConfigService
		const prodOpts = new DatabaseOptionService(prodCfg).createOptions()
		expect(prodOpts.autoCreate).toBe(true)
		expect(prodOpts.autoIndex).toBe(true)

		const migCfg = {
			get: (k: string) =>
				({
					"app.env": "migration",
					"app.name": "mig",
					"database.url": "mongodb://127.0.0.1/test",
					"database.debug": true
				})[k]
		} as unknown as ConfigService
		const migOpts = new DatabaseOptionService(migCfg).createOptions()
		expect(migOpts.autoCreate).toBe(false)
		expect(migOpts.autoIndex).toBe(false)
		expect(migOpts.maxPoolSize).toBe(20)
	})
})
