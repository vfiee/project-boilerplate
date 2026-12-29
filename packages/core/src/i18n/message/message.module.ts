import { DynamicModule, Global, Module } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { HeaderResolver, I18nJsonLoader, I18nModule } from "nestjs-i18n"
import * as fs from "fs"
import * as path from "path"
import { ENUM_MESSAGE_LANGUAGE } from "./enums/message.enum"
import { MessageService } from "./services/message.service"

@Global()
@Module({})
export class MessageModule {
	static forRoot(): DynamicModule {
		return {
			module: MessageModule,
			providers: [MessageService],
			exports: [MessageService],
			imports: [
				I18nModule.forRootAsync({
					imports: [],
					loader: I18nJsonLoader,
					inject: [ConfigService],
					resolvers: [new HeaderResolver(["x-custom-lang"])],
					useFactory: (configService: ConfigService) => ({
						fallbackLanguage: configService
							.get<string[]>("message.availableLanguage")
							.join(","),
						fallbacks: Object.values(ENUM_MESSAGE_LANGUAGE).reduce(
							(a, v) => ({ ...a, [`${v}-*`]: v }),
							{}
						),
						loaderOptions: {
							path: [
								path.join(__dirname, "../languages"),
								path.join(process.cwd(), "apps/identity-service/src/languages")
							].find(p => fs.existsSync(p))!,
							watch: true
						}
					})
				})
			],
			controllers: []
		}
	}
}
