import { Module } from "@nestjs/common"
import { MESSAGING_PROVIDER } from "src/modules/messaging/interfaces/messaging.provider.interface"
import { LogMessagingProvider } from "src/modules/messaging/providers/log-messaging.provider"
import { MessagingService } from "src/modules/messaging/services/messaging.service"

@Module({
	providers: [
		LogMessagingProvider,
		{
			provide: MESSAGING_PROVIDER,
			useExisting: LogMessagingProvider
		},
		MessagingService
	],
	exports: [MessagingService, MESSAGING_PROVIDER]
})
export class MessagingModule {}
