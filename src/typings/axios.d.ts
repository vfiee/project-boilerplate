import 'axios'

declare module 'axios' {
  export interface AxiosRequestConfig {
    module?: string
    toast?: boolean
  }
}

export {}
