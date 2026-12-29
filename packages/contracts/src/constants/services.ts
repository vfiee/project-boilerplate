export const SERVICE_NAMES = {
	GATEWAY: "gateway",
	IDENTITY: "identity-service",
	AUDIT: "audit-service",
	INFRA: "infra-service",
	DEMO: "demo-service"
} as const

export type ServiceName = (typeof SERVICE_NAMES)[keyof typeof SERVICE_NAMES]
