import "axios"

declare module "axios" {
	export interface AxiosRequestConfig {
		module?: string
		showError?: boolean
		skipAuth?: boolean
		useRefreshToken?: boolean
		_retry?: boolean
	}
}

export {}
