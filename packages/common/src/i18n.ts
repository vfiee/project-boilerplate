import {
	CONTEXT_HEADERS,
	DEFAULT_LANGUAGE,
	type SupportedLanguage
} from "../../contracts/src"
import enCommon from "./languages/en/common.json"
import zhCnCommon from "./languages/zh-cn/common.json"

export const COMMON_MESSAGES: Record<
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
	return (
		COMMON_MESSAGES[lang]?.[key] ??
		COMMON_MESSAGES[DEFAULT_LANGUAGE]?.[key] ??
		fallback ??
		key
	)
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
