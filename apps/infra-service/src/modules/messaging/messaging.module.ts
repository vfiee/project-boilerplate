import { Module } from "@nestjs/common"
import { MESSAGING_PROVIDER } from "./interfaces/messaging.provider.interface"
import { LogMessagingProvider } from "./providers/log-messaging.provider"
import { MessagingService } from "./services/messaging.service"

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
