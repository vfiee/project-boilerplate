import {
	CommonI18nModule,
	EVENT_BUS,
	LogEventBusService
} from "@boilerplate/core"
import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { MusicAuthModule } from "./common/auth/music-auth.module"
import { MusicHealthController } from "./modules/health/music-health.controller"
import { MusicRouterModule } from "./router/router.module"

export { MusicHealthController } from "./modules/health/music-health.controller"
export {
	MUSIC_IS_PUBLIC_KEY,
	MUSIC_REQUIRE_ADMIN_KEY,
	Public,
	RequireAdminAuth,
	RequireAuth
} from "./common/auth/music-auth.decorator"
export { MusicAuthGuard } from "./common/auth/music-auth.guard"
export {
	MusicAdminOverviewController,
	RoutesAdminModule
} from "./router/routes/routes.admin.module"
export {
	MusicAppOverviewController,
	RoutesAppModule
} from "./router/routes/routes.app.module"

@Module({
	imports: [
		CommonI18nModule,
		ConfigModule.forRoot({ isGlobal: true }),
		MusicAuthModule,
		MusicRouterModule
	],
	controllers: [MusicHealthController],
	providers: [
		{
			provide: EVENT_BUS,
			useClass: LogEventBusService
		}
	]
})
export class MusicServiceModule {}
