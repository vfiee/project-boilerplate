import { Logger, Type, ValidationPipe } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"
import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"
import { CONTEXT_HEADERS } from "../../../contracts/src"
import { GlobalHttpExceptionFilter } from "../http/exception-filter"
import {
	createLanguageMiddleware,
	registerCommonI18nService
} from "../i18n/i18n"
import { generateTraceId } from "../helper/utils"
import { I18nService } from "nestjs-i18n"

export interface IBootstrapOptions {
	serviceName: string
	port: number
	host?: string
}

export function createTraceIdMiddleware() {
	return (req: any, res: any, next: () => void) => {
		const incoming = req.headers?.[CONTEXT_HEADERS.TRACE_ID]
		const traceId =
			typeof incoming === "string" && incoming.length > 0
				? incoming
				: generateTraceId()
		req.headers[CONTEXT_HEADERS.TRACE_ID] = traceId
		res.setHeader(CONTEXT_HEADERS.TRACE_ID, traceId)
		next()
	}
}

export async function bootstrapMicroservice(
	rootModule: Type<unknown>,
	options: IBootstrapOptions
): Promise<NestNodeApplication> {
	const logger = new Logger(options.serviceName)
	const app = await NestFactory.create<NestNodeApplication>(
		rootModule,
		new NodeAdapter(),
		{ abortOnError: true }
	)

	app.enableShutdownHooks()
	app.enableCors()
	app.use(createTraceIdMiddleware())
	app.use(createLanguageMiddleware())
	try {
		registerCommonI18nService(app.get(I18nService, { strict: false }))
	} catch {
		// Service may not register nestjs-i18n explicitly; JSON fallback remains active.
	}
	app.useGlobalFilters(new GlobalHttpExceptionFilter())
	app.useGlobalPipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: false
		})
	)

	const host = options.host ?? "0.0.0.0"
	await app.listen(options.port, host)
	logger.log(
		`${options.serviceName} listening on http://${host}:${options.port}`
	)
	return app
}
