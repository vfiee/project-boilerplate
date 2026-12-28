import { ApiKeyModule } from "@app/modules/api-key/api-key.module"
import { HealthSystemController } from "@app/modules/health/controllers/health.system.controller"
import { HealthModule } from "@app/modules/health/health.module"
import { Module } from "@nestjs/common"

@Module({
	imports: [HealthModule, ApiKeyModule],
	controllers: [HealthSystemController]
})
export class RoutesSystemModule {}
