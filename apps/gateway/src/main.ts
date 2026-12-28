import { bootstrapMicroservice } from "../../../packages/common/src/bootstrap"
import { SERVICE_NAMES } from "../../../packages/contracts/src"
import { GatewayModule } from "./gateway.module"

async function main() {
	const port = Number(process.env.GATEWAY_PORT || 7002)
	await bootstrapMicroservice(GatewayModule, {
		serviceName: SERVICE_NAMES.GATEWAY,
		port
	})
}

void main()
