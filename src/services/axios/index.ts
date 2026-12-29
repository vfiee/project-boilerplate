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

export const axios = _axios.create({
	timeout: 30000,
	timeoutErrorMessage: "请求超时",
	headers: {
		"Content-Type": "application/json",
		"x-custom-lang": "zh"
	}
})

let isRefreshing = false
let refreshQueue: Array<(token: string | null) => void> = []

function resolveRefreshQueue(token: string | null): void {
	refreshQueue.forEach(cb => cb(token))
	refreshQueue = []
}

function getErrorMessage(error: unknown): string {
	return String(
		get(error, "data.message") ||
			get(error, "response.data.message") ||
			get(error, "message") ||
			"请求错误"
	)
}

function onRejected(error: unknown): void {
	const showErrorToast = Boolean(
		get(error, "config.toast", get(error, "response.config.toast", true))
	)
	if (!showErrorToast) return
	window.$message?.error?.(getErrorMessage(error))
}

function shouldSkipRefresh(config?: InternalAxiosRequestConfig): boolean {
	if (!config || config._retry || config.skipAuth || config.useRefreshToken) {
		return true
	}
	const url = config.url || ""
	return (
		url.includes("/auth/login/") ||
		url.includes("/auth/sign-up") ||
		url.includes("/auth/refresh")
	)
}

axios.interceptors.request.use((config: InternalAxiosRequestConfig) => {
	const requestModule = config.module || "common"
	const envStore = useEnvStore()
	const { modules } = envStore.currentEnv.value || {}
	const { proxyPrefix, url } = modules?.[requestModule] || {}
	config.baseURL =
		proxyPrefix && url ? (DEV ? `/${proxyPrefix}` : url) : DEFAULT_BASE_URL

	if (!config.skipAuth) {
		const authStore = useAuthStore()
		const token = config.useRefreshToken
			? authStore.refreshToken
			: authStore.accessToken
		if (token) {
			config.headers.Authorization = `Bearer ${token}`
		}
	}

	return config
})

axios.interceptors.response.use(
	(response: AxiosResponse<IdentityResponse>) => {
		const body = response.data
		const statusCode = body?.statusCode ?? response.status
		if (statusCode >= 200 && statusCode < 300) {
			return (body?.data ?? body) as unknown as AxiosResponse
		}
		onRejected(response)
		return Promise.reject(response)
	},
	async (error: AxiosError<IdentityResponse>) => {
		const isAborted = Boolean(get(error, "request.signal.aborted"))
		if (isAborted) {
			return Promise.reject(error)
		}

		const originalConfig = error.config
		const httpStatus = error.response?.status
		const bizStatus = error.response?.data?.statusCode
		const isUnauthorized = httpStatus === 401 || bizStatus === 5000

		if (isUnauthorized && !shouldSkipRefresh(originalConfig)) {
			const authStore = useAuthStore()
			if (!authStore.refreshToken) {
				authStore.clearAndRedirect()
				return Promise.reject(error)
			}

			originalConfig!._retry = true

			if (isRefreshing) {
				return new Promise((resolve, reject) => {
					refreshQueue.push(newToken => {
						if (!newToken) {
							reject(error)
							return
						}
						originalConfig!.headers.Authorization = `Bearer ${newToken}`
						resolve(axios(originalConfig!))
					})
				})
			}

			isRefreshing = true
			try {
				const newAccessToken = await authStore.refresh()
				resolveRefreshQueue(newAccessToken)
				originalConfig!.headers.Authorization = `Bearer ${newAccessToken}`
				return axios(originalConfig!)
			} catch (refreshError) {
				resolveRefreshQueue(null)
				authStore.clearAndRedirect()
				return Promise.reject(refreshError)
			} finally {
				isRefreshing = false
			}
		}

		onRejected(error)
		return Promise.reject(error)
	}
)
