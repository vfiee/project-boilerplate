/**
 * 校验并规范化站内 redirect 参数，防止 Open Redirect 攻击
 */
export function sanitizeRedirect(raw: unknown, fallback = "/index"): string {
	if (typeof raw !== "string") return fallback
	const value = raw.trim()
	if (
		!value.startsWith("/") ||
		value.startsWith("//") ||
		value.startsWith("/\\")
	) {
		return fallback
	}
	return value
}

/**
 * 校验外部 URL 是否为安全的 HTTP/HTTPS 协议
 */
export function isSafeExternalUrl(raw: unknown): boolean {
	if (typeof raw !== "string") return false
	const value = raw.trim()
	if (!value) return false
	try {
		const parsed = new URL(value)
		return parsed.protocol === "https:" || parsed.protocol === "http:"
	} catch {
		return false
	}
}
