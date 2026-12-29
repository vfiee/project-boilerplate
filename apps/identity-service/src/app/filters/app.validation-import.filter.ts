import { ExceptionFilter, Catch, ArgumentsHost } from "@nestjs/common"
import type { ArgumentsHost as _ArgsHost } from "@nestjs/common"
type HttpArgumentsHost = ReturnType<_ArgsHost["switchToHttp"]>
import { ConfigService } from "@nestjs/config"
import { Response } from "express"
import { IAppImportException } from "src/app/interfaces/app.interface"
import { FileImportException } from "@boilerplate/nest-kit"
import { HelperDateService } from "@boilerplate/nest-kit"
import { ENUM_MESSAGE_LANGUAGE } from "@boilerplate/nest-kit"
import {
	IMessageValidationImportError,
	IMessageValidationImportErrorParam
} from "@boilerplate/nest-kit"
import { MessageService } from "@boilerplate/nest-kit"
import { IRequestApp } from "@boilerplate/nest-kit"
import { ResponseMetadataDto } from "@boilerplate/nest-kit"

@Catch(FileImportException)
export class AppValidationImportFilter implements ExceptionFilter {
	constructor(
		private readonly messageService: MessageService,
		private readonly configService: ConfigService,
		private readonly helperDateService: HelperDateService
	) {}

	async catch(
		exception: FileImportException,
		host: ArgumentsHost
	): Promise<void> {
		const ctx: HttpArgumentsHost = host.switchToHttp()
		const response: Response = ctx.getResponse<Response>()
		const request: IRequestApp = ctx.getRequest<IRequestApp>()

		// metadata
		const today = this.helperDateService.create()
		const xLanguage: string =
			request.__language ??
			this.configService.get<ENUM_MESSAGE_LANGUAGE>("message.language")
		const xTimestamp = this.helperDateService.getTimestamp(today)
		const xTimezone = this.helperDateService.getZone(today)
		const xVersion =
			request.__version ??
			this.configService.get<string>("app.urlVersion.version")
		const xRepoVersion = this.configService.get<string>("app.version")
		const metadata: ResponseMetadataDto = {
			language: xLanguage,
			timestamp: xTimestamp,
			timezone: xTimezone,
			path: request.path,
			version: xVersion,
			repoVersion: xRepoVersion
		}

		// set response
		const message = this.messageService.setMessage(exception.message, {
			customLanguage: xLanguage
		})
		const errors: IMessageValidationImportError[] =
			this.messageService.setValidationImportMessage(
				exception.errors as IMessageValidationImportErrorParam[],
				{
					customLanguage: xLanguage
				}
			)

		const responseBody: IAppImportException = {
			statusCode: exception.statusCode,
			message,
			errors,
			_metadata: metadata
		}

		response
			.setHeader("x-custom-lang", xLanguage)
			.setHeader("x-timestamp", xTimestamp)
			.setHeader("x-timezone", xTimezone)
			.setHeader("x-version", xVersion)
			.setHeader("x-repo-version", xRepoVersion)
			.status(exception.httpStatus)
			.json(responseBody)

		return
	}
}
