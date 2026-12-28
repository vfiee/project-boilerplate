import { SERVICE_NAMES } from "@boilerplate/contracts"
import {
	MailModule,
	MessagingModule,
	StorageModule
} from "@boilerplate/infra-core"
import { Controller, Get, Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"

@Controller("infra")
export class InfraHealthController {
	@Get("health")
	health() {
		return {
			status: "ok",
			service: SERVICE_NAMES.INFRA,
			modules: ["storage", "mail", "messaging"]
		}
	}
}

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		StorageModule,
		MailModule,
		MessagingModule
	],
	controllers: [InfraHealthController]
})
export class InfraServiceModule {}
