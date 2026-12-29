import { Controller, Get, Module, Req } from "@nestjs/common"
import { Public, RequireAuth } from "../../common/auth/music-auth.decorator"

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

	@RequireAuth()
	@Get("me")
	me(@Req() req: any) {
		return {
			scope: "app",
			userId: req?.user?.userId ?? null
		}
	}
}

@Module({
	controllers: [MusicAppOverviewController]
})
export class RoutesAppModule {}
