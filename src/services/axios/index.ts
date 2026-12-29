import useEnvStore from '@/components/pickerEnv/store'
import _axios from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { get } from 'lodash-es'

export { _axios }

const { DEV, APP_ENV } = import.meta.env

export const isTest = APP_ENV === 'test'

export interface ApiResponse<T = unknown> {
  code: number
  data: T
  msg?: string
}

export const axios = _axios.create({
  timeout: 30000,
  adapter: 'fetch',
  timeoutErrorMessage: '请求超时',
  headers: {
    'Content-Type': 'application/json'
  }
})

function onRejected(error: unknown): void {
  const msg = String(get(error, 'data.msg') || '请求错误')
  const showErrorToast = Boolean(get(error, 'config.toast', true))
  if (!showErrorToast) return
  window.$message?.error?.(msg)
}

axios.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const requestModule = config.module || 'common'
  const envStore = useEnvStore()
  const { modules } = envStore.currentEnv.value || {}
  const { proxyPrefix, url } = modules?.[requestModule] || {}
  if (proxyPrefix && url) {
    config.baseURL = DEV ? `/${proxyPrefix}` : url
  }
  return config
})

axios.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { code, data } = response.data || {}
    if (code !== 1) {
      onRejected(response)
      return Promise.reject(response)
    }
    return data as unknown as AxiosResponse
  },
  (error: unknown) => {
    const isAborted = Boolean(get(error, 'request.signal.aborted'))
    if (!isAborted) {
      onRejected(get(error, 'response') || error)
    }
    return Promise.reject(error)
  }
)
