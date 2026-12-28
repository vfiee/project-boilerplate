import { ActivityModule } from "@app/modules/activity/activity.module"
import { ActivitySharedController } from "@app/modules/activity/controllers/activity.shared.controller"
import { SessionSharedController } from "@app/modules/session/controllers/session.shared.controller"
import { SessionModule } from "@app/modules/session/session.module"
import { Module } from "@nestjs/common"

@Module({
	imports: [SessionModule, ActivityModule],
	controllers: [SessionSharedController, ActivitySharedController]
})
export class RoutesSharedModule {}
