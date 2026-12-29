import { Controller, Get, Module, Req } from "@nestjs/common"
import { RequireAdminAuth } from "../../common/auth/music-auth.decorator"
import { MusicUserAdminController } from "../../modules/profile/controllers/user.admin.controller"
import { MusicUserModule } from "../../modules/profile/user.module"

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
	imports: [MusicUserModule],
	controllers: [MusicAdminOverviewController, MusicUserAdminController]
})
export class RoutesAdminModule {}
