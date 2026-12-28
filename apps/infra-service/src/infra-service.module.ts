import { CommonI18nModule, InternalKeyGuard } from "@boilerplate/common"
import {
	IStoragePresignPutInput,
	IStoragePresignPutResult,
	SERVICE_NAMES
} from "@boilerplate/contracts"
import { Body, Controller, Get, Module, Post, UseGuards } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { MailModule } from "./modules/mail/mail.module"
import { MessagingModule } from "./modules/messaging/messaging.module"
import { StorageService } from "./modules/storage/services/storage.service"
import { StorageModule } from "./modules/storage/storage.module"

@Controller("infra")
export class InfraHealthController {
	constructor(private readonly storageService: StorageService) {}

	@Get("health")
	health() {
		return {
			status: "ok",
			service: SERVICE_NAMES.INFRA,
			modules: ["storage", "mail", "messaging"]
		}
	}

	@UseGuards(InternalKeyGuard)
	@Post("storage/presign-put")
	presignPut(
		@Body() body: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult> {
		return this.storageService.presignPutItem(body)
	}
}

@Module({
	imports: [
		CommonI18nModule,
		ConfigModule.forRoot({ isGlobal: true }),
		StorageModule,
		MailModule,
		MessagingModule
	],
	controllers: [InfraHealthController]
})
export class InfraServiceModule {}
