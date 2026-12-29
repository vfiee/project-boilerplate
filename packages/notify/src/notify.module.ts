import { Module } from "@nestjs/common"
import { MailModule } from "./mail/mail.module"
import { SmsModule } from "./sms/sms.module"

@Module({
	imports: [MailModule, SmsModule],
	exports: [MailModule, SmsModule]
})
export class NotifyModule {}
