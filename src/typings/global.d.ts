import type { MessageInstance } from 'ant-design-vue/es/message/interface'
import type { ModalFuncProps } from 'ant-design-vue/es/modal'
import type { NotificationInstance } from 'ant-design-vue/es/notification'
import type { NProgress } from 'nprogress'

declare global {
  const BUILD_TIME: number

  interface Window {
    NProgress?: NProgress
    $message?: MessageInstance
    $notification?: NotificationInstance & {
      destroy?: (key?: string | number) => void
    }
    $modal?: {
      info: (props: ModalFuncProps) => unknown
      success: (props: ModalFuncProps) => unknown
      error: (props: ModalFuncProps) => unknown
      warning: (props: ModalFuncProps) => unknown
      confirm: (props: ModalFuncProps) => unknown
    }
  }
}

export {}
