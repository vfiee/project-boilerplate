import {
	CommonI18nModule,
	EVENT_BUS,
	GatewayAuthGuard,
	LogEventBusService
} from "@boilerplate/core"
import {
	DATABASE_CONNECTION_NAME,
	DatabaseModule,
	DatabaseOptionModule,
	DatabaseOptionService
} from "@boilerplate/database"
import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { APP_GUARD } from "@nestjs/core"
import { MongooseModule } from "@nestjs/mongoose"
import { infrastructureConfigs } from "./configs"
import { InfrastructureRouterModule } from "./router/router.module"

@Module({
	imports: [
		CommonI18nModule,
		ConfigModule.forRoot({
			isGlobal: true,
			load: infrastructureConfigs
		}),
		MongooseModule.forRootAsync({
			connectionName: DATABASE_CONNECTION_NAME,
			imports: [DatabaseOptionModule],
			inject: [DatabaseOptionService],
			useFactory: (dbOptions: DatabaseOptionService) =>
				dbOptions.createOptions()
		}),
		DatabaseModule.forRoot(),
		InfrastructureRouterModule
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: GatewayAuthGuard
		},
		{
			provide: EVENT_BUS,
			useClass: LogEventBusService
		}
	]
})
export class InfrastructureServiceModule {}
