import { RoutesAdminModule } from "@app/router/routes/routes.admin.module"
import { RoutesPublicModule } from "@app/router/routes/routes.public.module"
import { RoutesSharedModule } from "@app/router/routes/routes.shared.module"
import { RoutesSystemModule } from "@app/router/routes/routes.system.module"
import { Module } from "@nestjs/common"
import { RouterModule as NestJsRouterModule } from "@nestjs/core"

@Module({
	imports: [
		RoutesSystemModule,
		RoutesPublicModule,
		RoutesSharedModule,
		RoutesAdminModule,
		NestJsRouterModule.register([
			{
				path: "/system",
				module: RoutesSystemModule
			},
			{
				path: "/",
				module: RoutesPublicModule
			},
			{
				path: "/",
				module: RoutesSharedModule
			},
			{
				path: "/",
				module: RoutesAdminModule
			}
		])
	]
})
export class RouterModule {}
