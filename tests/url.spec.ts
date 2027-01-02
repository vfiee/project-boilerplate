import { describe, expect, it } from "vitest"
import { isSafeExternalUrl, sanitizeRedirect } from "@/utils/url"

describe("sanitizeRedirect", () => {
	it("allows valid internal relative paths", () => {
		expect(sanitizeRedirect("/index")).toBe("/index")
		expect(sanitizeRedirect("/media/collection?section=plans")).toBe(
			"/media/collection?section=plans"
		)
	})

	it("blocks open redirect and invalid inputs", () => {
		expect(sanitizeRedirect("https://evil.com")).toBe("/index")
		expect(sanitizeRedirect("//evil.com")).toBe("/index")
		expect(sanitizeRedirect("/\\evil.com")).toBe("/index")
		expect(sanitizeRedirect("javascript:alert(1)")).toBe("/index")
		expect(sanitizeRedirect("")).toBe("/index")
		expect(sanitizeRedirect(undefined, "/home")).toBe("/home")
	})
})

describe("isSafeExternalUrl", () => {
	it("allows http and https urls", () => {
		expect(isSafeExternalUrl("https://example.com")).toBe(true)
		expect(isSafeExternalUrl("http://127.0.0.1:7002")).toBe(true)
	})

	it("rejects non-http protocols and malformed urls", () => {
		expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false)
		expect(isSafeExternalUrl("data:text/html,<script>")).toBe(false)
		expect(isSafeExternalUrl("/relative")).toBe(false)
		expect(isSafeExternalUrl("")).toBe(false)
	})
})
