import { ConfigService } from "@nestjs/config"
import { describe, expect, it, vi } from "vitest"
import {
	DEFAULT_QUERY_TIMEOUT_MS,
	DEFAULT_SLOW_QUERY_THRESHOLD_MS,
	DatabaseEntity,
	DatabaseHelperQueryContain,
	DatabaseOptionService,
	DatabaseProp,
	DatabaseRepositoryBase,
	DatabaseSchema,
	DatabaseService,
	InjectDatabaseConnection,
	InjectDatabaseModel,
	createSlowQueryPlugin,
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

	it("covers createSlowQueryPlugin (fast, slow callback, slow logger, aggregate)", () => {
		expect(DEFAULT_SLOW_QUERY_THRESHOLD_MS).toBe(200)
		const preHooks = new Map<string, (this: any) => void>()
		const postHooks = new Map<string, (this: any) => void>()
		const mockSchema = {
			pre: (name: string, fn: (this: any) => void) => preHooks.set(name, fn),
			post: (name: string, fn: (this: any) => void) => postHooks.set(name, fn)
		}

		const events: any[] = []
		createSlowQueryPlugin({
			thresholdMs: 50,
			onSlowQuery: evt => events.push(evt)
		})(mockSchema as any)

		const ctxFast: any = { model: { collection: { name: "users" } } }
		vi.spyOn(Date, "now").mockReturnValue(1000)
		preHooks.get("find")!.call(ctxFast)
		vi.spyOn(Date, "now").mockReturnValue(1020)
		postHooks.get("find")!.call(ctxFast)
		expect(events).toHaveLength(0)

		const ctxSlow: any = { model: { collection: { name: "users" } } }
		vi.spyOn(Date, "now").mockReturnValue(1000)
		preHooks.get("findOne")!.call(ctxSlow)
		vi.spyOn(Date, "now").mockReturnValue(1200)
		postHooks.get("findOne")!.call(ctxSlow)
		expect(events).toHaveLength(1)
		expect(events[0]).toMatchObject({
			operation: "findOne",
			collection: "users",
			durationMs: 200
		})

		const aggCtx: any = { _model: { collection: { name: "orders" } } }
		vi.spyOn(Date, "now").mockReturnValue(1000)
		preHooks.get("aggregate")!.call(aggCtx)
		vi.spyOn(Date, "now").mockReturnValue(1500)
		postHooks.get("aggregate")!.call(aggCtx)
		expect(events).toHaveLength(2)

		// No start timestamp branch
		postHooks.get("find")!.call({})
		postHooks.get("aggregate")!.call({})

		// Default logger branch (no onSlowQuery) and no collection name
		const warnPlugin = createSlowQueryPlugin()
		const p2Pre = new Map<string, (this: any) => void>()
		const p2Post = new Map<string, (this: any) => void>()
		warnPlugin({
			pre: (n: string, f: (this: any) => void) => p2Pre.set(n, f),
			post: (n: string, f: (this: any) => void) => p2Post.set(n, f)
		} as any)
		const c2: any = {}
		vi.spyOn(Date, "now").mockReturnValue(1000)
		p2Pre.get("countDocuments")!.call(c2)
		vi.spyOn(Date, "now").mockReturnValue(1300)
		p2Post.get("countDocuments")!.call(c2)
		vi.restoreAllMocks()
	})

	it("covers DatabaseRepositoryBase findAllCursor, aggregate, countByField, and bulkWrite", async () => {
		const makeQuery = (result: any) => {
			const q: any = {
				select: vi.fn().mockReturnThis(),
				populate: vi.fn().mockReturnThis(),
				session: vi.fn().mockReturnThis(),
				sort: vi.fn().mockReturnThis(),
				limit: vi.fn().mockReturnThis(),
				maxTimeMS: vi.fn().mockReturnThis(),
				option: vi.fn().mockReturnThis(),
				exec: vi.fn().mockResolvedValue(result)
			}
			return q
		}

		const qCursor1 = makeQuery([{ _id: "3" }, { _id: "2" }, { _id: "1" }])
		const qCursor2 = makeQuery([{ _id: "1" }])
		const qAgg: any = makeQuery([
			{ _id: "ACTIVE", count: 5 },
			{ _id: "INACTIVE", count: 2 }
		])

		const mockModel = {
			find: vi.fn().mockReturnValueOnce(qCursor1).mockReturnValueOnce(qCursor2),
			aggregate: vi.fn().mockReturnValue(qAgg),
			bulkWrite: vi.fn().mockResolvedValue({ ok: 1, modifiedCount: 2 })
		}

		const repo = new DatabaseRepositoryBase<any, any>(mockModel as any, [
			"roles"
		])
		const page1 = await repo.findAllCursor(
			{ status: "ACTIVE" },
			{
				limit: 2,
				cursor: "9",
				direction: "asc",
				select: "_id",
				join: true,
				session: {} as any,
				timeoutMs: 3000
			}
		)
		expect(page1).toEqual({
			items: [{ _id: "3" }, { _id: "2" }],
			nextCursor: "2",
			hasMore: true
		})

		const page2 = await repo.findAllCursor(undefined, { limit: 2 })
		expect(page2).toEqual({
			items: [{ _id: "1" }],
			nextCursor: null,
			hasMore: false
		})

		const counts = await repo.countByField(
			"status",
			{ active: true },
			{
				session: {} as any,
				timeoutMs: 2000
			}
		)
		expect(counts).toEqual({ ACTIVE: 5, INACTIVE: 2 })

		const bulk = await repo.bulkWrite([{ deleteOne: { filter: { _id: "1" } } }])
		expect(bulk.modifiedCount).toBe(2)
	})
})
