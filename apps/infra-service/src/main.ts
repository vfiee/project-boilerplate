import { bootstrapMicroservice } from "../../../packages/common/src/bootstrap"
import { SERVICE_NAMES } from "../../../packages/contracts/src"
import { InfraServiceModule } from "./infra-service.module"

async function main() {
	const port = Number(process.env.INFRA_SERVICE_PORT || 7005)
	await bootstrapMicroservice(InfraServiceModule, {
		serviceName: SERVICE_NAMES.INFRA,
		port
	})
}

void main()
