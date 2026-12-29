import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus
} from "@nestjs/common"
import type { ArgumentsHost as _ArgsHost } from "@nestjs/common"
type HttpArgumentsHost = ReturnType<_ArgsHost["switchToHttp"]>
import { ConfigService } from "@nestjs/config"
import { Response } from "express"
import { IAppException } from "src/app/interfaces/app.interface"
import { HelperDateService } from "@boilerplate/nest-kit"
import { ENUM_MESSAGE_LANGUAGE } from "@boilerplate/nest-kit"
import { IMessageOptionsProperties } from "@boilerplate/nest-kit"
import { MessageService } from "@boilerplate/nest-kit"
import { IRequestApp } from "@boilerplate/nest-kit"
import { ResponseMetadataDto } from "@boilerplate/nest-kit"

@Catch(HttpException)
export class AppHttpFilter implements ExceptionFilter {
	private readonly globalPrefix: string
	private readonly docPrefix: string

	constructor(
		private readonly messageService: MessageService,
		private readonly configService: ConfigService,
		private readonly helperDateService: HelperDateService
	) {
		this.globalPrefix = this.configService.get<string>("app.globalPrefix")
		this.docPrefix = this.configService.get<string>("doc.prefix")
	}

	async catch(exception: HttpException, host: ArgumentsHost): Promise<void> {
		const ctx: HttpArgumentsHost = host.switchToHttp()
		const response: Response = ctx.getResponse<Response>()
		const request: IRequestApp = ctx.getRequest<IRequestApp>()

		if (
			!request.path.startsWith(this.globalPrefix) &&
			!request.path.startsWith(this.docPrefix)
		) {
			response.redirect(
				HttpStatus.PERMANENT_REDIRECT,
				`${this.globalPrefix}/public/hello`
			)

			return
		}

		// set default
		let statusHttp: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR
		let messagePath = `http.${statusHttp}`
		let statusCode = HttpStatus.INTERNAL_SERVER_ERROR
		let messageProperties: IMessageOptionsProperties
		let data: Record<string, any>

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
		let metadata: ResponseMetadataDto = {
			language: xLanguage,
			timestamp: xTimestamp,
			timezone: xTimezone,
			path: request.path,
			version: xVersion,
			repoVersion: xRepoVersion
		}

		// Restructure
		const responseException = exception.getResponse()
		statusHttp = exception.getStatus()
		messagePath = `http.${statusHttp}`
		statusCode = exception.getStatus()

		if (this.isErrorException(responseException)) {
			const { _metadata } = responseException

			statusCode = responseException.statusCode
			messagePath = responseException.message
			data = responseException.data
			messageProperties = _metadata?.customProperty?.messageProperties
			delete _metadata?.customProperty

			metadata = {
				...metadata,
				..._metadata
			}
		}

		const message: string = this.messageService.setMessage(messagePath, {
			customLanguage: xLanguage,
			properties: messageProperties
		})

		const responseBody: IAppException = {
			statusCode,
			message,
			_metadata: metadata,
			data
		}

		response
			.setHeader("x-custom-lang", xLanguage)
			.setHeader("x-timestamp", xTimestamp)
			.setHeader("x-timezone", xTimezone)
			.setHeader("x-version", xVersion)
			.setHeader("x-repo-version", xRepoVersion)
			.status(statusHttp)
			.json(responseBody)

		return
	}

	isErrorException(obj: any): obj is IAppException {
		return typeof obj === "object"
			? "statusCode" in obj && "message" in obj
			: false
	}
}
