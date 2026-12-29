import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
	Logger
} from "@nestjs/common"
import { CONTEXT_HEADERS } from "../../../contracts/src"
import {
	getRequestLanguage,
	translateCommon,
	translateMessage
} from "../i18n/i18n"

export interface IErrorResponseBody {
	statusCode: number
	message: string
	traceId?: string
	timestamp: string
	detail?: unknown
}

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
	private readonly logger = new Logger(GlobalHttpExceptionFilter.name)

	catch(exception: unknown, host: ArgumentsHost): void {
		const ctx = host.switchToHttp()
		const response = ctx.getResponse()
		const request = ctx.getRequest()

		if (response?.headersSent) {
			return
		}

		const isProduction = process.env.NODE_ENV === "production"
		const lang = getRequestLanguage(request)
		const traceId = request?.headers?.[CONTEXT_HEADERS.TRACE_ID] as
			| string
			| undefined

		let statusCode = HttpStatus.INTERNAL_SERVER_ERROR
		let message = translateCommon("internalError", lang)
		let detail: unknown

		if (exception instanceof HttpException) {
			statusCode = exception.getStatus()
			const res = exception.getResponse()
			if (typeof res === "string") {
				message = translateMessage(res, lang)
			} else if (res && typeof res === "object") {
				const body = res as Record<string, unknown>
				message =
					typeof body.message === "string"
						? translateMessage(body.message, lang)
						: Array.isArray(body.message)
							? body.message.join("; ")
							: message
				if (!isProduction && body.error !== undefined) {
					detail = body.error
				}
			}
		} else if (!isProduction && exception instanceof Error) {
			message = exception.message
			detail = exception.stack
		}

		const isError = exception instanceof Error
		const rawLogMessage = isError ? exception.message : message
		this.logger.error(
			`[${statusCode}] ${request?.method ?? "UNKNOWN"} ${request?.url ?? ""} traceId=${traceId ?? "-"} message=${rawLogMessage}`,
			isError ? exception.stack : undefined
		)

		// Redact internal URLs/hosts/stack traces only in client-facing 5xx responses
		if (isProduction && statusCode >= 500) {
			message = translateCommon("internalError", lang)
			detail = undefined
		}

		const payload: IErrorResponseBody = {
			statusCode,
			message,
			...(traceId ? { traceId } : {}),
			timestamp: new Date().toISOString(),
			...(detail !== undefined ? { detail } : {})
		}

		response.status(statusCode).json(payload)
	}
}
