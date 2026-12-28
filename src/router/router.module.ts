import { RoutesAdminModule } from "@app/router/routes/routes.admin.module"
import { Module } from "@nestjs/common"
import { RouterModule as NestJsRouterModule } from "@nestjs/core"

@Module({
	providers: [],
	exports: [],
	controllers: [],
	imports: [
		RoutesAdminModule,
		NestJsRouterModule.register([
			{
				path: "/admin",
				module: RoutesAdminModule
			}
		])
	]
})
export class RouterModule {}
