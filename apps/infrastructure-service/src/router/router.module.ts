import { Module } from "@nestjs/common"
import { RouterModule as NestJsRouterModule } from "@nestjs/core"
import { InfrastructureEmailModule } from "../modules/email/email.module"
import { InfrastructureHealthModule } from "../modules/health/health.module"
import { InfrastructureSmsModule } from "../modules/sms/sms.module"
import { InfrastructureStorageModule } from "../modules/storage/storage.module"

@Module({
	imports: [
		InfrastructureStorageModule,
		InfrastructureEmailModule,
		InfrastructureSmsModule,
		InfrastructureHealthModule,
		NestJsRouterModule.register([
			{ path: "/", module: InfrastructureStorageModule },
			{ path: "/", module: InfrastructureEmailModule },
			{ path: "/", module: InfrastructureSmsModule },
			{ path: "/", module: InfrastructureHealthModule }
		])
	]
})
export class InfrastructureRouterModule {}
