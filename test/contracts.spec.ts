import { describe, expect, it } from "vitest"
import {
	CONTEXT_HEADERS,
	EVENT_TOPICS,
	ROLE_TYPES,
	SERVICE_NAMES
} from "../packages/contracts/src"
import { GATEWAY_ROUTES } from "../apps/gateway/src/gateway.module"

describe("Cross-service contracts compatibility", () => {
	it("registers unique service names and route prefixes", () => {
		const serviceNames = Object.values(SERVICE_NAMES)
		expect(new Set(serviceNames).size).toBe(serviceNames.length)

		const prefixes = GATEWAY_ROUTES.map(r => r.prefix)
		expect(new Set(prefixes).size).toBe(prefixes.length)
		for (const route of GATEWAY_ROUTES) {
			expect(serviceNames).toContain(route.service)
			expect(route.defaultTarget).toMatch(
				/^http:\/\/127\.0\.0\.1:700[3-9](\/.*)?$/
			)
		}
	})

	it("defines required context headers, event topics, and role types", () => {
		expect(CONTEXT_HEADERS.TRACE_ID).toBe("x-trace-id")
		expect(CONTEXT_HEADERS.INTERNAL_KEY).toBe("x-internal-key")
		expect(EVENT_TOPICS.AUDIT_RECORDED).toBe("audit.recorded")
		expect(Object.values(ROLE_TYPES)).toEqual(["SUPER_ADMIN", "ADMIN", "USER"])
	})
})
