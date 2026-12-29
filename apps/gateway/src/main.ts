import { bootstrapMicroservice } from "@boilerplate/core"
import { SERVICE_NAMES } from "@boilerplate/contracts"
import { GatewayModule } from "./gateway.module"
import { setupGatewaySwaggerAggregator } from "./gateway-swagger"

async function main() {
	const port = Number(process.env.GATEWAY_PORT || 7002)
	await bootstrapMicroservice(GatewayModule, {
		serviceName: SERVICE_NAMES.GATEWAY,
		port,
		beforeListen: app => setupGatewaySwaggerAggregator(app, port)
	})
}

void main()
