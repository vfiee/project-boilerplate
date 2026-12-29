import { map } from 'lodash-es'
import type { ProxyOptions } from 'vite'

export interface EnvModuleConfig {
  proxyPrefix: string
  url: string
}

export interface EnvItemConfig {
  env: string
  name: string
  modules: Record<string, EnvModuleConfig>
}

export const envs: EnvItemConfig[] = [
  {
    env: 'test',
    name: '测试环境',
    modules: {
      common: {
        proxyPrefix: 'book-test',
        url: 'https://test-book.xxx.com'
      },
      login: {
        proxyPrefix: 'login-test',
        url: 'https://test-login.xxx.com'
      }
    }
  },
  {
    env: 'production',
    name: '正式环境',
    modules: {
      common: {
        proxyPrefix: 'book',
        url: 'https://book.xxx.com'
      },
      login: {
        proxyPrefix: 'login',
        url: 'https://login.xxx.com'
      }
    }
  }
]

export const getProxyConfig = (): Record<string, ProxyOptions> => {
  return map(envs, (config) => Object.values(config.modules))
    .flat()
    .reduce<Record<string, ProxyOptions>>((acc, { proxyPrefix, url }) => {
      acc[`/${proxyPrefix}`] = {
        target: url,
        secure: false,
        changeOrigin: true,
        headers: { Referer: url },
        rewrite: (path: string) =>
          path.replace(new RegExp(`^/${proxyPrefix}`), '')
      }
      return acc
    }, {})
}
