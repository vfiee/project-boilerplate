/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly APP_ENV?: string
	readonly VITE_GATEWAY_URL?: string
	readonly VITE_BASE_URL?: string
	readonly VITE_ANALYZE?: string
	readonly VITE_SOURCEMAP?: string
	readonly VITE_SHOW_ENV_PICKER?: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}

declare const BUILD_TIME: number
