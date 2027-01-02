import useEnvStore from "@/components/pickerEnv/store"
import { useAuthStore } from "@/stores"
import _axios from "axios"
import type {
	AxiosError,
	AxiosResponse,
	InternalAxiosRequestConfig
} from "axios"
import { get } from "es-toolkit/compat"
import type { IdentityResponse } from "../modules/auth/types"

export { _axios }

const { DEV, APP_ENV, VITE_GATEWAY_URL } = import.meta.env
export const isTest = APP_ENV === "test"

const GATEWAY_ORIGIN = String(
	VITE_GATEWAY_URL ?? "http://127.0.0.1:7002"
).replace(/\/+$/, "")
const DEFAULT_BASE_URL = DEV
	? "/api/identity"
	: GATEWAY_ORIGIN
		? `${GATEWAY_ORIGIN}/api/identity`
		: "/api/identity"
const SKIP_REFRESH_PATHS = ["/auth/login/", "/auth/sign-up", "/auth/refresh"]

export const axios = _axios.create({
	timeout: 30000,
	timeoutErrorMessage: "请求超时",
	headers: {
		"Content-Type": "application/json",
		"x-custom-lang": "zh"
	}
})

/** 单飞刷新锁：并发 401 共用同一个刷新 Promise */
let refreshPromise: Promise<string> | null = null

function resolveBaseUrl(moduleName = "common"): string {
	const envStore = useEnvStore()
	const { modules } = envStore.currentEnv.value || {}
	const target = modules?.[moduleName]
	const customGateway = envStore.customGatewayUrl.value
	if (customGateway && target?.proxyPrefix) {
		return `${customGateway}/${target.proxyPrefix}`
	}
	if (!target?.proxyPrefix || !target?.url) {
		return customGateway ? `${customGateway}/api/identity` : DEFAULT_BASE_URL
	}
	return DEV ? `/${target.proxyPrefix}` : target.url
}

function attachAuthHeader(config: InternalAxiosRequestConfig): void {
	if (config.skipAuth) return
	const authStore = useAuthStore()
	const token = config.useRefreshToken
		? authStore.refreshToken
		: authStore.accessToken
	if (token) {
		config.headers.Authorization = `Bearer ${token}`
	}
}

export function mapHttpErrorMessage(error: unknown): string {
	const serverMessage: unknown =
		get(error, "data.message") || get(error, "response.data.message")
	if (typeof serverMessage === "string" && serverMessage.trim()) {
		return serverMessage
	}
	const status = Number(get(error, "response.status", 0))
	if (status === 403) return "当前账号无权执行此操作"
	if (status === 404) return "请求的资源不存在"
	if (status === 409) return "数据已变更，请刷新后重试"
	if (status === 429) return "请求过于频繁，请稍后再试"
	if (status === 502 || status === 503 || status === 504) {
		return "服务暂不可用，请稍后再试"
	}
	if (status >= 500) return "服务器异常，请稍后再试"
	const code = get(error, "code")
	if (code === "ECONNABORTED") return "请求超时，请检查网络后重试"
	if (code === "ERR_NETWORK") return "网络连接异常，请检查网络"
	return String(get(error, "message") || "请求错误")
}

function notifyError(error: unknown): void {
	const showError = Boolean(
		get(
			error,
			"config.showError",
			get(error, "response.config.showError", true)
		)
	)
	if (!showError) return
	window.$message?.error?.(mapHttpErrorMessage(error))
}

function shouldTryRefresh(
	error: AxiosError<IdentityResponse>,
	config?: InternalAxiosRequestConfig
): config is InternalAxiosRequestConfig {
	const isUnauthorized =
		error.response?.status === 401 || error.response?.data?.statusCode === 5000
	if (!isUnauthorized || !config) return false
	if (config._retry || config.skipAuth || config.useRefreshToken) return false
	const url = config.url || ""
	return !SKIP_REFRESH_PATHS.some(path => url.includes(path))
}

function refreshTokenOnce(): Promise<string> {
	if (!refreshPromise) {
		const authStore = useAuthStore()
		refreshPromise = authStore
			.refresh()
			.catch(error => {
				authStore.clearAndRedirect()
				throw error
			})
			.finally(() => {
				refreshPromise = null
			})
	}
	return refreshPromise
}

axios.interceptors.request.use(async config => {
	config.baseURL = resolveBaseUrl(config.module)
	if (refreshPromise && !config.skipAuth && !config.useRefreshToken) {
		await refreshPromise
	}
	attachAuthHeader(config)
	return config
})

axios.interceptors.response.use(
	(response: AxiosResponse<IdentityResponse>) => {
		const body = response.data
		const statusCode = body?.statusCode ?? response.status
		if (statusCode >= 200 && statusCode < 300) {
			if (response.config.preservePagination)
				return body as unknown as AxiosResponse
			return (body?.data ?? body) as unknown as AxiosResponse
		}
		notifyError(response)
		return Promise.reject(response)
	},
	async (error: AxiosError<IdentityResponse>) => {
		if (get(error, "request.signal.aborted")) {
			return Promise.reject(error)
		}

		const config = error.config
		if (shouldTryRefresh(error, config)) {
			const authStore = useAuthStore()
			if (!authStore.refreshToken) {
				authStore.clearAndRedirect()
				return Promise.reject(error)
			}

			config._retry = true
			const newToken = await refreshTokenOnce()
			config.headers.Authorization = `Bearer ${newToken}`
			return axios(config)
		}

		notifyError(error)
		return Promise.reject(error)
	}
)
