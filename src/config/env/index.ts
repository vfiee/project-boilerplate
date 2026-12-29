import { map } from "es-toolkit/compat"
import type { ProxyOptions } from "vite"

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
		env: "test",
		name: "测试环境",
		modules: {
			common: {
				proxyPrefix: "identity-api",
				url: "http://127.0.0.1:7003"
			},
			auth: {
				proxyPrefix: "identity-api",
				url: "http://127.0.0.1:7003"
			},
			storage: {
				proxyPrefix: "storage-api",
				url: "http://127.0.0.1:7006"
			}
		}
	},
	{
		env: "production",
		name: "正式环境",
		modules: {
			common: {
				proxyPrefix: "identity-api",
				url: "http://127.0.0.1:7003"
			},
			auth: {
				proxyPrefix: "identity-api",
				url: "http://127.0.0.1:7003"
			},
			storage: {
				proxyPrefix: "storage-api",
				url: "http://127.0.0.1:7006"
			}
		}
	}
]

export const getProxyConfig = (): Record<string, ProxyOptions> => {
	return map(envs, config => Object.values(config.modules))
		.flat()
		.reduce<Record<string, ProxyOptions>>((acc, { proxyPrefix, url }) => {
			acc[`/${proxyPrefix}`] = {
				target: url,
				secure: false,
				changeOrigin: true,
				headers: { Referer: url },
				rewrite: (path: string) =>
					path.replace(new RegExp(`^/${proxyPrefix}`), "")
			}
			return acc
		}, {})
}
