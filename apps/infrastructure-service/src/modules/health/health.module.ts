import { Module } from "@nestjs/common"
import { HealthSystemController } from "./controllers/health.system.controller"

@Module({
	controllers: [HealthSystemController]
})
export class InfrastructureHealthModule {}
