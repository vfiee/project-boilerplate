import { MailModule } from "@boilerplate/notify"
import { Module } from "@nestjs/common"
import { NotificationLogModule } from "../notification-log/notification-log.module"
import { EmailInternalController } from "./controllers/email.internal.controller"
import { EmailDispatchService } from "./services/email-dispatch.service"

@Module({
	imports: [MailModule, NotificationLogModule],
	controllers: [EmailInternalController],
	providers: [EmailDispatchService],
	exports: [EmailDispatchService]
})
export class InfrastructureEmailModule {}
