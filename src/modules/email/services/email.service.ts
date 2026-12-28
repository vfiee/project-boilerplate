import { MailerService } from "@nestjs-modules/mailer"
import { Injectable, Logger } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { title } from "case"
import { HelperDateService } from "src/common/helper/services/helper.date.service"
import { EmailCreateDto } from "src/modules/email/dtos/email.create.dto"
import { EmailMobileNumberVerifiedDto } from "src/modules/email/dtos/email.mobile-number-verified.dto"
import { EmailResetPasswordDto } from "src/modules/email/dtos/email.reset-password.dto"
import { EmailSendDto } from "src/modules/email/dtos/email.send.dto"
import { EmailTempPasswordDto } from "src/modules/email/dtos/email.temp-password.dto"
import { EmailVerificationDto } from "src/modules/email/dtos/email.verification.dto"
import { EmailVerifiedDto } from "src/modules/email/dtos/email.verified.dto"
import { ENUM_SEND_EMAIL_PROCESS } from "src/modules/email/enums/email.enum"
import { IEmailService } from "src/modules/email/interfaces/email.service.interface"

@Injectable()
export class EmailService implements IEmailService {
	private readonly logger = new Logger(EmailService.name)

	private readonly fromEmail: string
	private readonly supportEmail: string

	private readonly homeName: string
	private readonly homeUrl: string

	constructor(
		private readonly helperDateService: HelperDateService,
		private readonly configService: ConfigService,
		private readonly mailerService: MailerService
	) {
		this.fromEmail = this.configService.get<string>("email.fromEmail")
		this.supportEmail = this.configService.get<string>("email.supportEmail")

		this.homeName = this.configService.get<string>("home.name")
		this.homeUrl = this.configService.get<string>("home.url")
	}

	async sendChangePassword({ name, email }: EmailSendDto): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.CHANGE_PASSWORD,
				template: "change-password",
				context: {
					homeName: this.homeName,
					name: title(name),
					supportEmail: this.supportEmail,
					homeUrl: this.homeUrl
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendWelcome({ name, email }: EmailSendDto): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.WELCOME,
				template: "welcome",
				context: {
					email,
					name: title(name),
					homeUrl: this.homeUrl,
					homeName: this.homeName,
					supportEmail: this.supportEmail
				}
			})
			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendCreate(
		{ name, email }: EmailSendDto,
		{ password: passwordString, passwordExpiredAt }: EmailCreateDto
	): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.CREATE,
				template: "create",
				context: {
					homeName: this.homeName,
					name: title(name),
					email: title(email),
					supportEmail: this.supportEmail,
					homeUrl: this.homeUrl,
					password: passwordString,
					passwordExpiredAt:
						this.helperDateService.formatToRFC2822(passwordExpiredAt)
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendTempPassword(
		{ name, email }: EmailSendDto,
		{ password: passwordString, passwordExpiredAt }: EmailTempPasswordDto
	): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.TEMPORARY_PASSWORD,
				template: "temp-password",
				context: {
					homeName: this.homeName,
					name: title(name),
					password: passwordString,
					supportEmail: this.supportEmail,
					homeUrl: this.homeUrl,
					passwordExpiredAt:
						this.helperDateService.formatToRFC2822(passwordExpiredAt)
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendResetPassword(
		{ name, email }: EmailSendDto,
		{ expiredDate, url }: EmailResetPasswordDto
	): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.RESET_PASSWORD,
				template: "reset-password",
				context: {
					homeName: this.homeName,
					name: title(name),
					supportEmail: this.supportEmail,
					homeUrl: this.homeUrl,
					url: `${this.homeUrl}/${url}`,
					expiredDate: this.helperDateService.formatToIsoDate(expiredDate)
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendVerification(
		{ name, email }: EmailSendDto,
		{ expiredAt, reference, otp }: EmailVerificationDto
	): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.VERIFICATION,
				template: "verification",
				context: {
					otp,
					reference,
					name: title(name),
					homeUrl: this.homeUrl,
					homeName: this.homeName,
					supportEmail: this.supportEmail,
					expiredAt: this.helperDateService.formatToString(new Date(expiredAt))
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendEmailVerified(
		{ name, email }: EmailSendDto,
		{ reference }: EmailVerifiedDto
	): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.EMAIL_VERIFIED,
				template: "email-verified",
				context: {
					homeName: this.homeName,
					name: title(name),
					homeUrl: this.homeUrl,
					reference,
					supportEmail: this.supportEmail
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}

	async sendMobileNumberVerified(
		{ name, email }: EmailSendDto,
		{ reference, mobileNumber }: EmailMobileNumberVerifiedDto
	): Promise<boolean> {
		try {
			await this.mailerService.sendMail({
				to: email,
				from: this.fromEmail,
				subject: ENUM_SEND_EMAIL_PROCESS.MOBILE_NUMBER_VERIFIED,
				template: "mobile-number-verified",
				context: {
					homeName: this.homeName,
					name: title(name),
					supportEmail: this.supportEmail,
					homeUrl: this.homeUrl,
					reference,
					mobileNumber
				}
			})

			return true
		} catch (err: unknown) {
			this.logger.error(err)

			return false
		}
	}
}
