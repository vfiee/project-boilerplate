import { HealthSystemController } from "@app/modules/health/controllers/health.system.controller"
import { HealthModule } from "@app/modules/health/health.module"
import { Module } from "@nestjs/common"

@Module({
	imports: [HealthModule],
	controllers: [HealthSystemController]
})
export class RoutesSystemModule {}
