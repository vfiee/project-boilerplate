import { AuthModule } from "@app/modules/auth/auth.module"
import { SessionSharedController } from "@app/modules/session/controllers/session.shared.controller"
import { SessionModule } from "@app/modules/session/session.module"
import { UserModule } from "@app/modules/user/user.module"
import { Module } from "@nestjs/common"

@Module({
	imports: [SessionModule, AuthModule, UserModule],
	controllers: [SessionSharedController]
})
export class RoutesSharedModule {}
