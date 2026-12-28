import { bootstrapMicroservice } from "../../../packages/common/src/bootstrap"
import { SERVICE_NAMES } from "../../../packages/contracts/src"
import { IdentityServiceModule } from "./identity-service.module"

async function main() {
	const port = Number(process.env.IDENTITY_SERVICE_PORT || 7003)
	await bootstrapMicroservice(IdentityServiceModule, {
		serviceName: SERVICE_NAMES.IDENTITY,
		port
	})
}

void main()
