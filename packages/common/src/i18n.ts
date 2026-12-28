import {
	CONTEXT_HEADERS,
	DEFAULT_LANGUAGE,
	type SupportedLanguage
} from "../../contracts/src"

export const COMMON_MESSAGES: Record<
	SupportedLanguage,
	Record<string, string>
> = {
	"zh-cn": {
		internalError: "服务器内部错误",
		badRequest: "请求参数错误",
		unauthorized: "未授权访问",
		forbidden: "无权限访问",
		notFound: "资源不存在",
		missingBearerToken: "缺少访问令牌",
		invalidBearerToken: "无效的访问令牌",
		invalidInternalKey: "无效的内部服务密钥",
		badGateway: "上游服务不可用",
		gatewayTimeout: "上游服务响应超时"
	},
	en: {
		internalError: "Internal server error",
		badRequest: "Bad request",
		unauthorized: "Unauthorized",
		forbidden: "Forbidden",
		notFound: "Not found",
		missingBearerToken: "Missing bearer token",
		invalidBearerToken: "Invalid bearer token",
		invalidInternalKey: "Invalid internal service key",
		badGateway: "Bad Gateway: upstream service unavailable",
		gatewayTimeout: "Gateway Timeout: upstream service timed out"
	}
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
