import { BadRequestException } from "@nestjs/common"
import { firstValueFrom, of } from "rxjs"
import { describe, expect, it, vi } from "vitest"
import { z } from "zod"
import {
	RESPONSE_ZOD_SCHEMA_META_KEY,
	Response,
	ResponseInterceptor,
	ResponsePaging,
	ResponsePagingInterceptor,
	validateEnvWithZod,
	ZodBody,
	ZodFile,
	ZodFiles,
	ZodHeaders,
	ZodParam,
	ZodParams,
	ZodQuery,
	zodToOpenApiSchema
} from "@boilerplate/core"

describe("Zod decorators, OpenAPI, and env helpers (100% coverage)", () => {
	it("creates parameter decorators and validates file, files, and headers", () => {
		const bodySchema = z.object({ name: z.string().min(1) })
		const querySchema = z.object({ page: z.coerce.number().int().min(1) })
		const paramsSchema = z.object({ id: z.string().min(1) })
		const idSchema = z.string().min(1)
		const fileSchema = z.object({
			originalname: z.string(),
			mimetype: z.string(),
			size: z.number().int().min(1)
		})
		const filesSchema = z.array(fileSchema).min(1)
		const headersSchema = z.object({ "x-custom-lang": z.string().min(1) })

		class TestController {
			handle(
				@ZodBody(bodySchema) _body: z.infer<typeof bodySchema>,
				@ZodQuery(querySchema) _query: z.infer<typeof querySchema>,
				@ZodParams(paramsSchema) _params: z.infer<typeof paramsSchema>,
				@ZodParam("id", idSchema) _id: z.infer<typeof idSchema>,
				@ZodFile(fileSchema) _file: z.infer<typeof fileSchema>,
				@ZodFiles(filesSchema) _files: z.infer<typeof filesSchema>,
				@ZodHeaders(headersSchema) _headers: z.infer<typeof headersSchema>
			) {
				return true
			}
		}

		const argsMetadata = Reflect.getMetadata(
			"__routeArguments__",
			TestController,
			"handle"
		)
		const customFactories = Object.values(argsMetadata)
			.filter((v: any) => typeof v?.factory === "function")
			.map((v: any) => v.factory as (data: unknown, ctx: unknown) => unknown)

		expect(customFactories).toHaveLength(3)

		const sampleFile = {
			originalname: "avatar.png",
			mimetype: "image/png",
			size: 1024
		}
		const validCtx = {
			switchToHttp: () => ({
				getRequest: () => ({
					file: sampleFile,
					files: [sampleFile],
					headers: { "x-custom-lang": "zh-cn" }
				})
			})
		}
		const invalidCtx = {
			switchToHttp: () => ({
				getRequest: () => ({ file: undefined, files: [], headers: {} })
			})
		}

		for (const factory of customFactories) {
			expect(factory(undefined, validCtx)).toBeDefined()
			expect(() => factory(undefined, invalidCtx)).toThrow(BadRequestException)
		}
	})

	it("converts Zod schema to OpenAPI JSON Schema without $schema", () => {
		const schema = z.object({
			title: z.string().min(1),
			count: z.number().int().optional()
		})
		const openApi = zodToOpenApiSchema(schema)
		expect(openApi.$schema).toBeUndefined()
		expect(openApi.type).toBe("object")
		expect(openApi.properties).toBeDefined()
	})

	it("validates environment variables with validateEnvWithZod", () => {
		const envSchema = z.object({
			PORT: z.coerce.number().int().min(1),
			APP_NAME: z.string().min(1)
		})

		expect(
			validateEnvWithZod("music-service", envSchema, {
				PORT: "7005",
				APP_NAME: "music"
			})
		).toEqual({ PORT: 7005, APP_NAME: "music" })

		expect(() =>
			validateEnvWithZod("music-service", envSchema, { PORT: "not-a-number" })
		).toThrow(/\[music-service\] Invalid environment variables/)

		expect(() =>
			validateEnvWithZod("svc", z.string().min(3), "a" as any)
		).toThrow(/\(root\)/)
	})

	it("strips undeclared fields in @Response and @ResponsePaging via Zod schema", async () => {
		const publicSchema = z.object({
			id: z.string(),
			name: z.string()
		})

		class RespCtrl {
			@Response("user.get", { schema: publicSchema })
			get() {
				return { data: { id: "1", name: "Alice", secret: "hidden" } }
			}

			@ResponsePaging("user.list", { schema: publicSchema })
			list() {
				return {
					_pagination: { total: 1, totalPage: 1 },
					data: [{ id: "1", name: "Alice", secret: "hidden" }]
				}
			}
		}

		const getSchema = Reflect.getMetadata(
			RESPONSE_ZOD_SCHEMA_META_KEY,
			RespCtrl.prototype.get
		)
		const listSchema = Reflect.getMetadata(
			RESPONSE_ZOD_SCHEMA_META_KEY,
			RespCtrl.prototype.list
		)
		expect(getSchema).toBe(publicSchema)
		expect(listSchema).toBe(publicSchema)

		const reflector = {
			get: (key: string) => {
				if (key === RESPONSE_ZOD_SCHEMA_META_KEY) return publicSchema
				return "user.ok"
			}
		}
		const messageService = { setMessage: vi.fn(() => "ok") }
		const configService = { get: vi.fn(() => "1") }
		const helperDateService = {
			create: vi.fn(() => new Date()),
			getTimestamp: vi.fn(() => 1),
			getZone: vi.fn(() => "UTC")
		}
		const ctx = {
			getType: () => "http",
			getHandler: () => RespCtrl.prototype.get,
			switchToHttp: () => ({
				getRequest: () => ({ path: "/test", __language: "zh-cn" }),
				getResponse: () => ({
					statusCode: 200,
					setHeader: vi.fn(),
					status: vi.fn()
				})
			})
		}

		const singleInterceptor = new ResponseInterceptor(
			reflector as any,
			messageService as any,
			configService as any,
			helperDateService as any
		)
		const singleRes = await firstValueFrom(
			singleInterceptor.intercept(ctx as any, {
				handle: () => of({ data: { id: "1", name: "Alice", secret: "hidden" } })
			})
		)
		expect((await singleRes).data).toEqual({ id: "1", name: "Alice" })

		const pagingInterceptor = new ResponsePagingInterceptor(
			reflector as any,
			messageService as any,
			configService as any,
			helperDateService as any
		)
		const pagingRes = await firstValueFrom(
			pagingInterceptor.intercept(ctx as any, {
				handle: () =>
					of({
						_pagination: { total: 1, totalPage: 1 },
						data: [{ id: "1", name: "Alice", secret: "hidden" }]
					})
			})
		)
		expect((await pagingRes).data).toEqual([{ id: "1", name: "Alice" }])
	})
})
