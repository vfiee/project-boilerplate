import { describe, expect, it } from "vitest"
import {
	isValidGatewayUrl,
	normalizeGatewayUrl
} from "@/components/pickerEnv/store"

describe("gateway url helpers", () => {
	it("normalizes trailing slashes and whitespace", () => {
		expect(normalizeGatewayUrl("  http://127.0.0.1:7002///  ")).toBe(
			"http://127.0.0.1:7002"
		)
		expect(normalizeGatewayUrl("")).toBe("")
	})

	it("validates http/https gateway urls and allows empty reset value", () => {
		expect(isValidGatewayUrl("")).toBe(true)
		expect(isValidGatewayUrl("http://127.0.0.1:7002")).toBe(true)
		expect(isValidGatewayUrl("https://api.example.com")).toBe(true)
		expect(isValidGatewayUrl("ftp://example.com")).toBe(false)
		expect(isValidGatewayUrl("not-a-url")).toBe(false)
	})
})
