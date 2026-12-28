import { bootstrapMicroservice } from "@boilerplate/common"
import { SERVICE_NAMES } from "@boilerplate/contracts"
import { DemoServiceModule } from "./demo-service.module"

async function main() {
	const port = Number(process.env.DEMO_SERVICE_PORT || 7006)
	await bootstrapMicroservice(DemoServiceModule, {
		serviceName: SERVICE_NAMES.DEMO,
		port
	})
}

void main()
