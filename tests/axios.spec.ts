import { createPinia, setActivePinia } from "pinia"
import { beforeEach, describe, expect, it } from "vitest"
import { mapHttpErrorMessage } from "@/services/axios"

describe("mapHttpErrorMessage", () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it("prefers server message when provided", () => {
		expect(
			mapHttpErrorMessage({
				response: { status: 422, data: { message: "邮箱已存在" } }
			})
		).toBe("邮箱已存在")
	})

	it("maps common HTTP status codes", () => {
		expect(mapHttpErrorMessage({ response: { status: 403 } })).toBe(
			"当前账号无权执行此操作"
		)
		expect(mapHttpErrorMessage({ response: { status: 404 } })).toBe(
			"请求的资源不存在"
		)
		expect(mapHttpErrorMessage({ response: { status: 409 } })).toBe(
			"数据已变更，请刷新后重试"
		)
		expect(mapHttpErrorMessage({ response: { status: 429 } })).toBe(
			"请求过于频繁，请稍后再试"
		)
		expect(mapHttpErrorMessage({ response: { status: 503 } })).toBe(
			"服务暂不可用，请稍后再试"
		)
		expect(mapHttpErrorMessage({ response: { status: 500 } })).toBe(
			"服务器异常，请稍后再试"
		)
	})

	it("maps network and timeout errors", () => {
		expect(mapHttpErrorMessage({ code: "ECONNABORTED" })).toBe(
			"请求超时，请检查网络后重试"
		)
		expect(mapHttpErrorMessage({ code: "ERR_NETWORK" })).toBe(
			"网络连接异常，请检查网络"
		)
	})
})
