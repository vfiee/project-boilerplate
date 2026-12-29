import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    label?: string
    icon?: string
    iconFontSize?: number
    needLogin?: boolean
    roles?: string[]
    href?: string
    keepAlive?: boolean
    hideInMenu?: boolean
    multipleTab?: boolean
    fixedIndexInTab?: number
    activeMenu?: string
    order?: number
  }
}

export {}
