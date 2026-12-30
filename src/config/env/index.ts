import { map } from "es-toolkit/compat"
import type { ProxyOptions } from "vite"

export interface EnvModuleConfig {
	proxyPrefix: string
	url: string
	rewrite?: boolean
}

export interface EnvItemConfig {
	env: string
	name: string
	modules: Record<string, EnvModuleConfig>
}

const GATEWAY_URL = "http://127.0.0.1:7002"

export const envs: EnvItemConfig[] = [
	{
		env: "test",
		name: "测试环境",
		modules: {
			common: {
				proxyPrefix: "api/identity",
				url: `${GATEWAY_URL}/api/identity`,
				rewrite: false
			},
			auth: {
				proxyPrefix: "api/identity",
				url: `${GATEWAY_URL}/api/identity`,
				rewrite: false
			},
			storage: {
				proxyPrefix: "api/infrastructure",
				url: `${GATEWAY_URL}/api/infrastructure`,
				rewrite: false
			},
			music: {
				proxyPrefix: "api/music",
				url: `${GATEWAY_URL}/api/music`,
				rewrite: false
			}
		}
	},
	{
		env: "production",
		name: "正式环境",
		modules: {
			common: {
				proxyPrefix: "api/identity",
				url: `${GATEWAY_URL}/api/identity`,
				rewrite: false
			},
			auth: {
				proxyPrefix: "api/identity",
				url: `${GATEWAY_URL}/api/identity`,
				rewrite: false
			},
			storage: {
				proxyPrefix: "api/infrastructure",
				url: `${GATEWAY_URL}/api/infrastructure`,
				rewrite: false
			},
			music: {
				proxyPrefix: "api/music",
				url: `${GATEWAY_URL}/api/music`,
				rewrite: false
			}
		}
	}
]

export const getProxyConfig = (): Record<string, ProxyOptions> => {
	return map(envs, config => Object.values(config.modules))
		.flat()
		.reduce<Record<string, ProxyOptions>>(
			(acc, { proxyPrefix, url, rewrite = true }) => {
				acc[`/${proxyPrefix}`] = {
					target: rewrite ? url : GATEWAY_URL,
					secure: false,
					changeOrigin: true,
					headers: { Referer: GATEWAY_URL },
					rewrite: rewrite
						? (path: string) => path.replace(new RegExp(`^/${proxyPrefix}`), "")
						: undefined
				}
				return acc
			},
			{}
		)
}
