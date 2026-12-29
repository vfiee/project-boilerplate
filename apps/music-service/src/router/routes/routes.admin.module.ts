import { Controller, Get, Module, Req } from "@nestjs/common"
import { RequireAdminAuth } from "../../common/auth/music-auth.decorator"

@RequireAdminAuth()
@Controller({
	version: "1",
	path: "/overview"
})
export class MusicAdminOverviewController {
	@Get()
	overview(@Req() req: any) {
		return {
			scope: "admin",
			userId: req?.user?.userId ?? null
		}
	}
}

@Module({
	controllers: [MusicAdminOverviewController]
})
export class RoutesAdminModule {}
