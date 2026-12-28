import { ActivityModule } from "@app/modules/activity/activity.module"
import { ActivitySharedController } from "@app/modules/activity/controllers/activity.shared.controller"
import { AuthModule } from "@app/modules/auth/auth.module"
import { SessionSharedController } from "@app/modules/session/controllers/session.shared.controller"
import { SessionModule } from "@app/modules/session/session.module"
import { UserModule } from "@app/modules/user/user.module"
import { Module } from "@nestjs/common"

@Module({
	imports: [SessionModule, ActivityModule, AuthModule, UserModule],
	controllers: [SessionSharedController, ActivitySharedController]
})
export class RoutesSharedModule {}
