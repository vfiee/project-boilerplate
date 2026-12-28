import { Module } from "@nestjs/common"
import { AppModule } from "../../../src/app/app.module"

/**
 * Identity & RBAC microservice entrypoint.
 * Hosts auth, multi-role user, role, policy (CASL), session, api-key, and reset-password.
 */
@Module({
	imports: [AppModule]
})
export class IdentityServiceModule {}
