import {
	CommonI18nModule,
	EVENT_BUS,
	LogEventBusService
} from "@boilerplate/core"
import {
	DATABASE_CONNECTION_NAME,
	DatabaseModule,
	DatabaseOptionModule,
	DatabaseOptionService
} from "@boilerplate/database"
import { storageConfig } from "@boilerplate/storage"
import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { MongooseModule } from "@nestjs/mongoose"
import databaseConfig from "./configs/database.config"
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
		ConfigModule.forRoot({
			isGlobal: true,
			load: [databaseConfig, storageConfig]
		}),
		MongooseModule.forRootAsync({
			connectionName: DATABASE_CONNECTION_NAME,
			imports: [DatabaseOptionModule],
			inject: [DatabaseOptionService],
			useFactory: (dbOptions: DatabaseOptionService) =>
				dbOptions.createOptions()
		}),
		DatabaseModule.forRoot(),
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
