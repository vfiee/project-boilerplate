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

const { DEV, APP_ENV } = import.meta.env
export const isTest = APP_ENV === "test"

const DEFAULT_BASE_URL = DEV
	? "/api/identity"
	: "http://127.0.0.1:7002/api/identity"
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
	const { modules } = useEnvStore().currentEnv.value || {}
	const target = modules?.[moduleName]
	if (!target?.proxyPrefix || !target?.url) return DEFAULT_BASE_URL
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

function notifyError(error: unknown): void {
	const showError = Boolean(
		get(
			error,
			"config.showError",
			get(error, "response.config.showError", true)
		)
	)
	if (!showError) return
	const message = String(
		get(error, "data.message") ||
			get(error, "response.data.message") ||
			get(error, "message") ||
			"请求错误"
	)
	window.$message?.error?.(message)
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
