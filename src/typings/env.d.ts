/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly APP_ENV?: string
  readonly VITE_BASE_URL?: string
  readonly [key: string]: string | boolean | undefined
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
