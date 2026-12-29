import {
	CallHandler,
	ExecutionContext,
	HttpStatus,
	Injectable,
	NestInterceptor
} from "@nestjs/common"
import type { ArgumentsHost as _ArgsHost } from "@nestjs/common"
type HttpArgumentsHost = ReturnType<_ArgsHost["switchToHttp"]>
import { ConfigService } from "@nestjs/config"
import { Reflector } from "@nestjs/core"
import { Response } from "express"
import { Observable } from "rxjs"
import { map } from "rxjs/operators"
import { HelperDateService } from "../../helper/services/helper.date.service"
import { ENUM_MESSAGE_LANGUAGE } from "../../i18n/message/enums/message.enum"
import { IMessageOptionsProperties } from "../../i18n/message/interfaces/message.interface"
import { MessageService } from "../../i18n/message/services/message.service"
import { IRequestApp } from "../../request/interfaces/request.interface"
import type { ZodType } from "zod"
import {
	RESPONSE_MESSAGE_PATH_META_KEY,
	RESPONSE_MESSAGE_PROPERTIES_META_KEY,
	RESPONSE_ZOD_SCHEMA_META_KEY
} from "../constants/response.constant"
import {
	ResponsePagingDto,
	ResponsePagingMetadataDto
} from "../dtos/response.paging.dto"
import { IResponsePaging } from "../interfaces/response.interface"

@Injectable()
export class ResponsePagingInterceptor implements NestInterceptor<
	Promise<ResponsePagingDto>
> {
	constructor(
		private readonly reflector: Reflector,
		private readonly messageService: MessageService,
		private readonly configService: ConfigService,
		private readonly helperDateService: HelperDateService
	) {}

	intercept(
		context: ExecutionContext,
		next: CallHandler
	): Observable<Promise<ResponsePagingDto>> {
		if (context.getType() === "http") {
			return next.handle().pipe(
				map(async (res: Promise<IResponsePaging<any>>) => {
					const ctx: HttpArgumentsHost = context.switchToHttp()
					const response: Response = ctx.getResponse()
					const request: IRequestApp = ctx.getRequest<IRequestApp>()

					let messagePath: string = this.reflector.get<string>(
						RESPONSE_MESSAGE_PATH_META_KEY,
						context.getHandler()
					)
					let messageProperties: IMessageOptionsProperties =
						this.reflector.get<IMessageOptionsProperties>(
							RESPONSE_MESSAGE_PROPERTIES_META_KEY,
							context.getHandler()
						)

					let httpStatus: HttpStatus = response.statusCode
					let statusCode: number = response.statusCode
					let data: Record<string, any>[] = []

					// metadata
					const today = this.helperDateService.create()
					const xPath = request.path
					const xPagination = request.__pagination
					const xLanguage: string =
						request.__language ??
						this.configService.get<ENUM_MESSAGE_LANGUAGE>("message.language")
					const xTimestamp = this.helperDateService.getTimestamp(today)
					const xTimezone = this.helperDateService.getZone(today)
					const xVersion =
						request.__version ??
						this.configService.get<string>("app.urlVersion.version")
					const xRepoVersion = this.configService.get<string>("app.version")
					let metadata: ResponsePagingMetadataDto = {
						language: xLanguage,
						timestamp: xTimestamp,
						timezone: xTimezone,
						path: xPath,
						version: xVersion,
						repoVersion: xRepoVersion
					}

					// response
					const responseData = (await res) as IResponsePaging<any>
					if (!responseData) {
						throw new Error("ResponsePaging must instanceof IResponsePaging")
					} else if (!responseData.data || !Array.isArray(responseData.data)) {
						throw new Error("Field data must in array and can not be empty")
					}

					const { _metadata } = responseData

					data = responseData.data
					httpStatus = _metadata?.customProperty?.httpStatus ?? httpStatus
					statusCode = _metadata?.customProperty?.statusCode ?? statusCode
					messagePath = _metadata?.customProperty?.message ?? messagePath
					messageProperties =
						_metadata?.customProperty?.messageProperties ?? messageProperties

					delete _metadata?.customProperty

					// metadata pagination
					metadata = {
						...metadata,
						..._metadata,
						pagination: {
							...xPagination,
							...responseData._pagination
						}
					}

					const responseSchema = this.reflector.get<ZodType | undefined>(
						RESPONSE_ZOD_SCHEMA_META_KEY,
						context.getHandler()
					)
					if (responseSchema) {
						data = data.map(item => responseSchema.parse(item))
					}

					const message: string = this.messageService.setMessage(messagePath, {
						customLanguage: xLanguage,
						properties: messageProperties
					})

					response.setHeader("x-custom-lang", xLanguage)
					response.setHeader("x-timestamp", xTimestamp)
					response.setHeader("x-timezone", xTimezone)
					response.setHeader("x-version", xVersion)
					response.setHeader("x-repo-version", xRepoVersion)
					response.status(httpStatus)

					return {
						statusCode,
						message,
						_metadata: metadata,
						data
					}
				})
			)
		}

		return next.handle()
	}
}
