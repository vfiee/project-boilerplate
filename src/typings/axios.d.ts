import "axios"

declare module "axios" {
	export interface AxiosRequestConfig {
		module?: string
		preservePagination?: boolean
		showError?: boolean
		skipAuth?: boolean
		useRefreshToken?: boolean
		_retry?: boolean
	}
}

export {}
