import { bootstrapMicroservice } from "../../../packages/common/src/bootstrap"
import { SERVICE_NAMES } from "../../../packages/contracts/src"
import { AuditServiceModule } from "./audit-service.module"

async function main() {
	const port = Number(process.env.AUDIT_SERVICE_PORT || 7004)
	await bootstrapMicroservice(AuditServiceModule, {
		serviceName: SERVICE_NAMES.AUDIT,
		port
	})
}

void main()
