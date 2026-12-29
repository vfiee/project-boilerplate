import { SmsModule } from "@boilerplate/notify"
import { Module } from "@nestjs/common"
import { SmsInternalController } from "./controllers/sms.internal.controller"
import { SmsDispatchService } from "./services/sms-dispatch.service"

@Module({
	imports: [SmsModule],
	controllers: [SmsInternalController],
	providers: [SmsDispatchService],
	exports: [SmsDispatchService]
})
export class InfrastructureSmsModule {}
