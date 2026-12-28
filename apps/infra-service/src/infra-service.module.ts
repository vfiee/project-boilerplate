import { Controller, Get, Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { SERVICE_NAMES } from "../../../packages/contracts/src"
import { StorageModule } from "../../../src/modules/storage/storage.module"
import { MailModule } from "../../../src/modules/mail/mail.module"
import { MessagingModule } from "../../../src/modules/messaging/messaging.module"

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
