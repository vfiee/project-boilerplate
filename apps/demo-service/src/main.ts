import { bootstrapMicroservice } from "../../../packages/common/src/bootstrap"
import { SERVICE_NAMES } from "../../../packages/contracts/src"
import { DemoServiceModule } from "./demo-service.module"

async function main() {
	const port = Number(process.env.DEMO_SERVICE_PORT || 7006)
	await bootstrapMicroservice(DemoServiceModule, {
		serviceName: SERVICE_NAMES.DEMO,
		port
	})
}

void main()
