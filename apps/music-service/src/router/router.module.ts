import { Module } from "@nestjs/common"
import { RouterModule as NestJsRouterModule } from "@nestjs/core"
import { RoutesAdminModule } from "./routes/routes.admin.module"
import { RoutesAppModule } from "./routes/routes.app.module"

@Module({
	imports: [
		RoutesAdminModule,
		RoutesAppModule,
		NestJsRouterModule.register([
			{
				path: "/admin",
				module: RoutesAdminModule
			},
			{
				path: "/app",
				module: RoutesAppModule
			}
		])
	]
})
export class MusicRouterModule {}
