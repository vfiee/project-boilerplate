import {
	CONTEXT_HEADERS,
	DEFAULT_LANGUAGE,
	type SupportedLanguage
} from "../../../contracts/src"
import { translateCommon } from "../i18n/i18n"
import { normalizeBaseUrl } from "../helper/utils"

export interface IServiceRequestOptions {
	method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
	headers?: Record<string, string | undefined>
	body?: unknown
	timeoutMs?: number
	traceId?: string
	lang?: SupportedLanguage
	retries?: number
	retryDelayMs?: number
}

const RETRYABLE_STATUS_CODES = new Set([502, 503, 504])

function sleep(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms))
}

export class ServiceClient {
	private readonly baseUrl: string
	private readonly defaultTimeoutMs: number

	constructor(baseUrl: string, defaultTimeoutMs = 5000) {
		this.baseUrl = normalizeBaseUrl(baseUrl)
		this.defaultTimeoutMs = defaultTimeoutMs
	}

	async request<T = unknown>(
		path: string,
		options: IServiceRequestOptions = {}
	): Promise<T> {
		const method = options.method ?? "GET"
		const normalizedPath = path.startsWith("/") ? path : `/${path}`
		const url = `${this.baseUrl}${normalizedPath}`

		const headers: Record<string, string> = {
			"content-type": "application/json"
		}

		for (const [key, value] of Object.entries(options.headers ?? {})) {
			if (value !== undefined) {
				headers[key.toLowerCase()] = value
			}
		}

		if (options.traceId && !headers[CONTEXT_HEADERS.TRACE_ID]) {
			headers[CONTEXT_HEADERS.TRACE_ID] = options.traceId
		}

		if (options.lang && !headers[CONTEXT_HEADERS.LANG]) {
			headers[CONTEXT_HEADERS.LANG] = options.lang
		}

		if (
			process.env.INTERNAL_API_KEY &&
			!headers[CONTEXT_HEADERS.INTERNAL_KEY]
		) {
			headers[CONTEXT_HEADERS.INTERNAL_KEY] = process.env.INTERNAL_API_KEY
		}

		const maxRetries = options.retries ?? 0
		const retryDelayMs = options.retryDelayMs ?? 100

		for (let attempt = 0; attempt <= maxRetries; attempt++) {
			const response = await fetch(url, {
				method,
				headers,
				body:
					options.body !== undefined ? JSON.stringify(options.body) : undefined,
				signal: AbortSignal.timeout(options.timeoutMs ?? this.defaultTimeoutMs)
			})

			if (response.ok) {
				if (response.status === 204) {
					return undefined as T
				}
				return (await response.json()) as T
			}

			if (attempt < maxRetries && RETRYABLE_STATUS_CODES.has(response.status)) {
				await sleep(retryDelayMs * 2 ** attempt)
				continue
			}

			throw new Error(
				`${translateCommon("serviceRequestFailed", options.lang ?? DEFAULT_LANGUAGE)}: ${response.status} ${method} ${normalizedPath}`
			)
		}

		/* v8 ignore next */
		throw new Error(`ServiceClient request failed: ${method} ${normalizedPath}`)
	}
}
