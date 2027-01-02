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

const DEFAULT_GATEWAY_URL = "http://127.0.0.1:7002"

const rawGatewayUrl =
	(import.meta as { env?: Record<string, string | undefined> }).env
		?.VITE_GATEWAY_URL ?? DEFAULT_GATEWAY_URL
const GATEWAY_URL = rawGatewayUrl.replace(/\/+$/, "")

function buildModuleUrl(prefix: string): string {
	return GATEWAY_URL ? `${GATEWAY_URL}/${prefix}` : `/${prefix}`
}

export const envs: EnvItemConfig[] = [
	{
		env: "test",
		name: "测试环境",
		modules: {
			common: {
				proxyPrefix: "api/identity",
				url: buildModuleUrl("api/identity"),
				rewrite: false
			},
			auth: {
				proxyPrefix: "api/identity",
				url: buildModuleUrl("api/identity"),
				rewrite: false
			},
			storage: {
				proxyPrefix: "api/infrastructure",
				url: buildModuleUrl("api/infrastructure"),
				rewrite: false
			},
			music: {
				proxyPrefix: "api/music",
				url: buildModuleUrl("api/music"),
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
				url: buildModuleUrl("api/identity"),
				rewrite: false
			},
			auth: {
				proxyPrefix: "api/identity",
				url: buildModuleUrl("api/identity"),
				rewrite: false
			},
			storage: {
				proxyPrefix: "api/infrastructure",
				url: buildModuleUrl("api/infrastructure"),
				rewrite: false
			},
			music: {
				proxyPrefix: "api/music",
				url: buildModuleUrl("api/music"),
				rewrite: false
			}
		}
	}
]

export const getProxyConfig = (): Record<string, ProxyOptions> => {
	const proxyTarget = GATEWAY_URL || DEFAULT_GATEWAY_URL
	return map(envs, config => Object.values(config.modules))
		.flat()
		.reduce<Record<string, ProxyOptions>>(
			(acc, { proxyPrefix, url, rewrite = true }) => {
				acc[`/${proxyPrefix}`] = {
					target: rewrite ? url : proxyTarget,
					secure: false,
					changeOrigin: true,
					headers: { Referer: proxyTarget },
					rewrite: rewrite
						? (path: string) => path.replace(new RegExp(`^/${proxyPrefix}`), "")
						: undefined
				}
				return acc
			},
			{}
		)
}
