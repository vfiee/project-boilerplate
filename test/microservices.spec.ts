import { EVENT_TOPICS, SERVICE_NAMES } from "../packages/contracts/src"
import { LogEventBusService } from "../packages/common/src"
import { generateTraceId, maskSecret, normalizeBaseUrl } from "../packages/utils/src"
import { GATEWAY_ROUTES } from "../apps/gateway/src/gateway.module"
import { AuditService } from "../apps/audit-service/src/audit-service.module"
import { DemoController } from "../apps/demo-service/src/demo-service.module"

describe("Microservices workspace architecture", () => {
	it("exposes shared utils helpers", () => {
		expect(generateTraceId()).toMatch(/^[0-9a-f-]{36}$/i)
		expect(normalizeBaseUrl("http://localhost:3000///")).toBe("http://localhost:3000")
		expect(maskSecret("abcdef1234")).toBe("***1234")
	})

	it("configures gateway routes for all microservices", () => {
		const prefixes = GATEWAY_ROUTES.map(r => r.prefix)
		expect(prefixes).toEqual([
			"/api/identity",
			"/api/audit",
			"/api/infra",
			"/api/demo"
		])
	})

	it("publishes event via EventBus and records it in AuditService", async () => {
		const bus = new LogEventBusService()
		const demo = new DemoController(bus)
		const audit = new AuditService()

		const event = await demo.pingEvent()
		expect(event.topic).toBe(EVENT_TOPICS.AUDIT_RECORDED)
		expect(event.source).toBe(SERVICE_NAMES.DEMO)

		await audit.record(event as any)
		expect(audit.list()).toHaveLength(1)
		expect(audit.list()[0].eventId).toBe(event.eventId)
	})
})
