export { NotifyModule } from "./notify.module"
export { MailModule } from "./mail/mail.module"
export { default as mailConfig } from "./mail/mail.config"
export { MailService } from "./mail/services/mail.service"
export { MAIL_PROVIDER } from "./mail/interfaces/mail.provider.interface"
export type {
	IMailMessage,
	IMailProvider,
	IMailResult
} from "./mail/interfaces/mail.provider.interface"
export { LogMailProvider } from "./mail/providers/log-mail.provider"
export { SmtpMailProvider } from "./mail/providers/smtp-mail.provider"
export * from "./mail/enums/mail.enum"
export { SmsModule } from "./sms/sms.module"
export { default as smsConfig } from "./sms/sms.config"
export { SmsService } from "./sms/services/sms.service"
export { SMS_PROVIDER } from "./sms/interfaces/sms.provider.interface"
export type {
	ISmsPayload,
	ISmsProvider,
	ISmsResult
} from "./sms/interfaces/sms.provider.interface"
export { LogSmsProvider } from "./sms/providers/log-sms.provider"
