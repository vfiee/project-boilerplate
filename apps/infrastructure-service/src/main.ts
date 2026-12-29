import { bootstrapMicroservice } from "@boilerplate/core"
import { SERVICE_NAMES } from "@boilerplate/contracts"
import { InfrastructureServiceModule } from "./infrastructure-service.module"

async function main() {
	const port = Number(process.env.INFRASTRUCTURE_SERVICE_PORT || 7006)
	await bootstrapMicroservice(InfrastructureServiceModule, {
		serviceName: SERVICE_NAMES.INFRASTRUCTURE,
		port
	})
}

void main()
