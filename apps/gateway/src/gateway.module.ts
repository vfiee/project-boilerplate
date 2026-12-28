import { Module } from "@nestjs/common"
import { Controller, Get } from "@nestjs/common"
import { SERVICE_NAMES } from "../../../packages/contracts/src"

export interface IGatewayRouteRule {
	prefix: string
	service: string
	targetEnv: string
	authRequired: boolean
}

export const GATEWAY_ROUTES: IGatewayRouteRule[] = [
	{
		prefix: "/api/identity",
		service: SERVICE_NAMES.IDENTITY,
		targetEnv: "IDENTITY_SERVICE_URL",
		authRequired: false
	},
	{
		prefix: "/api/audit",
		service: SERVICE_NAMES.AUDIT,
		targetEnv: "AUDIT_SERVICE_URL",
		authRequired: true
	},
	{
		prefix: "/api/infra",
		service: SERVICE_NAMES.INFRA,
		targetEnv: "INFRA_SERVICE_URL",
		authRequired: true
	},
	{
		prefix: "/api/demo",
		service: SERVICE_NAMES.DEMO,
		targetEnv: "DEMO_SERVICE_URL",
		authRequired: false
	}
]

@Controller("health")
export class GatewayHealthController {
	@Get()
	check() {
		return {
			status: "ok",
			service: SERVICE_NAMES.GATEWAY,
			routes: GATEWAY_ROUTES.map(r => r.prefix)
		}
	}
}

@Module({
	controllers: [GatewayHealthController]
})
export class GatewayModule {}
