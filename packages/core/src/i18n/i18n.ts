import {
	CONTEXT_HEADERS,
	DEFAULT_LANGUAGE,
	type SupportedLanguage
} from "../../../contracts/src"
import { Global, Module } from "@nestjs/common"
import {
	AcceptLanguageResolver,
	HeaderResolver,
	I18nJsonLoader,
	I18nModule,
	I18nService
} from "nestjs-i18n"
import * as path from "path"
import enCommon from "./languages/en/common.json"
import zhCnCommon from "./languages/zh-cn/common.json"

/**
 * Shared nestjs-i18n module for all microservices (gateway, audit, infra, demo).
 * Loads JSON translation files from packages/common/src/languages/{zh-cn,en}/.
 */
@Global()
@Module({
	imports: [
		I18nModule.forRoot({
			fallbackLanguage: DEFAULT_LANGUAGE,
			fallbacks: {
				"zh-*": "zh-cn",
				"en-*": "en"
			},
			loader: I18nJsonLoader,
			loaderOptions: {
				path: path.join(__dirname, "languages"),
				watch: false
			},
			resolvers: [
				new HeaderResolver([CONTEXT_HEADERS.LANG]),
				AcceptLanguageResolver
			]
		})
	],
	exports: [I18nModule]
})
export class CommonI18nModule {}

let activeI18nService: I18nService | undefined

export function registerCommonI18nService(service?: I18nService): void {
	activeI18nService = service
}

const COMMON_JSON_RESOURCES: Record<
	SupportedLanguage,
	Record<string, string>
> = {
	"zh-cn": zhCnCommon,
	en: enCommon
}

export function resolveLanguage(
	input?: string | string[] | null
): SupportedLanguage {
	const raw = Array.isArray(input) ? input[0] : input
	if (!raw || typeof raw !== "string") {
		return DEFAULT_LANGUAGE
	}
	const primary = raw.split(",")[0].split(";")[0].trim().toLowerCase()
	if (primary.startsWith("en")) {
		return "en"
	}
	if (primary.startsWith("zh")) {
		return "zh-cn"
	}
	return DEFAULT_LANGUAGE
}

export function translateCommon(
	key: string,
	lang: SupportedLanguage = DEFAULT_LANGUAGE,
	fallback?: string
): string {
	if (activeI18nService) {
		const translated = activeI18nService.translate(`common.${key}`, {
			lang
		}) as string
		if (translated && translated !== `common.${key}`) {
			return translated
		}
	}
	return (
		COMMON_JSON_RESOURCES[lang]?.[key] ??
		COMMON_JSON_RESOURCES[DEFAULT_LANGUAGE]?.[key] ??
		fallback ??
		key
	)
}

export function translateMessage(
	key: string,
	lang: SupportedLanguage = DEFAULT_LANGUAGE
): string {
	if (activeI18nService && /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/.test(key)) {
		const translated = activeI18nService.translate(key, {
			lang
		}) as string
		if (translated && translated !== key) {
			return translated
		}
	}
	return key
}

export function getRequestLanguage(req: {
	headers?: Record<string, string | string[] | undefined>
}): SupportedLanguage {
	const custom = req?.headers?.[CONTEXT_HEADERS.LANG]
	if (custom) {
		return resolveLanguage(custom)
	}
	return resolveLanguage(req?.headers?.["accept-language"])
}

export function createLanguageMiddleware() {
	return (req: any, res: any, next: () => void) => {
		const lang = getRequestLanguage(req)
		if (req?.headers) {
			req.headers[CONTEXT_HEADERS.LANG] = lang
		}
		res?.setHeader?.(CONTEXT_HEADERS.LANG, lang)
		next()
	}
}
