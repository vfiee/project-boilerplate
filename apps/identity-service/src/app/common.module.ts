import KeyvRedis from "@keyv/redis"
import { BullModule } from "@nestjs/bullmq"
import { CacheModule, CacheOptions } from "@nestjs/cache-manager"
import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { MongooseModule } from "@nestjs/mongoose"
import { LoggerModule as PinoLoggerModule } from "nestjs-pino"
import { DATABASE_CONNECTION_NAME } from "@boilerplate/database"
import { DatabaseModule, DatabaseOptionModule } from "@boilerplate/database"
import { DatabaseOptionService } from "@boilerplate/database"
import { FileModule } from "@boilerplate/nest-kit"
import { HelperModule } from "@boilerplate/nest-kit"
import { LoggerOptionModule } from "@boilerplate/nest-kit"
import { LoggerOptionService } from "@boilerplate/nest-kit"
import { MessageModule } from "@boilerplate/nest-kit"
import { PaginationModule } from "@boilerplate/nest-kit"
import { RequestModule } from "@boilerplate/nest-kit"
import configs from "src/configs"
import { AuthModule } from "src/modules/auth/auth.module"
import { PolicyModule } from "src/modules/policy/policy.module"

@Module({
	controllers: [],
	providers: [],
	imports: [
		ConfigModule.forRoot({
			load: configs,
			isGlobal: true,
			cache: true,
			envFilePath: [".env", ".env-local"],
			expandVariables: false
		}),
		MongooseModule.forRootAsync({
			connectionName: DATABASE_CONNECTION_NAME,
			imports: [DatabaseOptionModule],
			inject: [DatabaseOptionService],
			useFactory: (databaseService: DatabaseOptionService) =>
				databaseService.createOptions()
		}),
		BullModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => ({
				connection: {
					host: configService.get<string>("redis.queue.host"),
					port: configService.get<number>("redis.queue.port"),
					username: configService.get<string>("redis.queue.username"),
					password: configService.get<string>("redis.queue.password"),
					tls: configService.get<any>("redis.queue.tls")
				},
				defaultJobOptions: {
					backoff: {
						type: "exponential",
						delay: 3000
					},
					attempts: 3
				}
			})
		}),
		CacheModule.registerAsync({
			isGlobal: true,
			imports: [ConfigModule],
			useFactory: async (
				configService: ConfigService
			): Promise<CacheOptions> => ({
				max: configService.get<number>("redis.cached.max"),
				ttl: configService.get<number>("redis.cached.ttl"),
				stores: [
					new KeyvRedis({
						socket: {
							host: configService.get<string>("redis.cached.host"),
							port: configService.get<number>("redis.cached.port"),
							tls: configService.get<boolean>("redis.cached.tls")
						},
						username: configService.get<string>("redis.cached.username"),
						password: configService.get<string>("redis.cached.password")
					})
				]
			}),
			inject: [ConfigService]
		}),
		PinoLoggerModule.forRootAsync({
			imports: [LoggerOptionModule],
			providers: [],
			inject: [LoggerOptionService],
			useFactory: async (loggerOptionService: LoggerOptionService) => {
				return loggerOptionService.createOptions()
			}
		}),
		MessageModule.forRoot(),
		HelperModule.forRoot(),
		RequestModule.forRoot(),
		PolicyModule.forRoot(),
		AuthModule.forRoot(),
		FileModule.forRoot(),
		DatabaseModule.forRoot(),
		PaginationModule.forRoot()
	]
})
export class CommonModule {}
