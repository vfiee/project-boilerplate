import { Controller, Get, Module, Req } from "@nestjs/common"
import { Public } from "../../common/auth/music-auth.decorator"
import { MusicUserAppController } from "../../modules/profile/controllers/user.app.controller"
import { MusicUserModule } from "../../modules/profile/user.module"

@Controller({
	version: "1",
	path: "/home"
})
export class MusicAppOverviewController {
	@Public()
	@Get()
	home() {
		return {
			scope: "app",
			public: true
		}
	}

	// Protected automatically by global APP_GUARD (GatewayAuthGuard)
	@Get("me")
	me(@Req() req: any) {
		return {
			scope: "app",
			userId: req?.user?.userId ?? null
		}
	}
}

@Module({
	imports: [MusicUserModule],
	controllers: [MusicAppOverviewController, MusicUserAppController]
})
export class RoutesAppModule {}
