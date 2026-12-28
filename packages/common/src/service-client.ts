import { CONTEXT_HEADERS } from "../../contracts/src"
import { normalizeBaseUrl } from "./utils"

export interface IServiceRequestOptions {
	method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
	headers?: Record<string, string | undefined>
	body?: unknown
	timeoutMs?: number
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

		if (
			process.env.INTERNAL_API_KEY &&
			!headers[CONTEXT_HEADERS.INTERNAL_KEY]
		) {
			headers[CONTEXT_HEADERS.INTERNAL_KEY] = process.env.INTERNAL_API_KEY
		}

		const response = await fetch(url, {
			method: options.method ?? "GET",
			headers,
			body:
				options.body !== undefined ? JSON.stringify(options.body) : undefined,
			signal: AbortSignal.timeout(options.timeoutMs ?? this.defaultTimeoutMs)
		})

		if (!response.ok) {
			throw new Error(
				`ServiceClient request failed: ${response.status} ${options.method ?? "GET"} ${normalizedPath}`
			)
		}

		return (await response.json()) as T
	}
}
