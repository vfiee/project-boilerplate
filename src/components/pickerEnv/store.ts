import type { EnvItemConfig, EnvModuleConfig } from "@/config"
import { getStorage, removeStorage, setStorage } from "@/utils"
import { computed, ref } from "vue"

export interface PickerEnvItem extends EnvItemConfig {
	active?: boolean
}

const { APP_ENV } = import.meta.env

const CURRENT_STORAGE_ENV_KEY = "ENV_CONFIG_CURRENT_ENV_KEY"
const CUSTOM_GATEWAY_URL_KEY = "ENV_CONFIG_CUSTOM_GATEWAY_URL"

export function normalizeGatewayUrl(raw: string): string {
	return raw.trim().replace(/\/+$/, "")
}

export function isValidGatewayUrl(raw: string): boolean {
	const value = raw.trim()
	if (!value) return true
	try {
		const parsed = new URL(value)
		return parsed.protocol === "http:" || parsed.protocol === "https:"
	} catch {
		return false
	}
}

export function setActiveEnv(
	envs: PickerEnvItem[],
	index: number
): PickerEnvItem[] {
	for (let i = 0; i < envs.length; i++) {
		envs[i].active = i === index
	}
	if (envs[index]) {
		setStorage(CURRENT_STORAGE_ENV_KEY, envs[index])
	}
	return envs
}

export function getEnvs(configs: PickerEnvItem[]): PickerEnvItem[] {
	const storageEnv = getStorage<PickerEnvItem>(CURRENT_STORAGE_ENV_KEY)
	if (storageEnv) {
		const index = configs.findIndex(config => config.env === storageEnv.env)
		return setActiveEnv(configs, index === -1 ? 0 : index)
	}
	const activeIndex = configs.findIndex(config => !!config.active)
	if (activeIndex !== -1) {
		return setActiveEnv(configs, activeIndex)
	}
	const targetEnv = APP_ENV || "production"
	const envIndex = configs.findIndex(config => config.env === targetEnv)
	return setActiveEnv(configs, envIndex === -1 ? 0 : envIndex)
}

const $visible = ref(false)
const $envs = ref<PickerEnvItem[]>([])
const $customGatewayUrl = ref(
	normalizeGatewayUrl(getStorage<string>(CUSTOM_GATEWAY_URL_KEY) || "")
)

export const useEnvStore = (envs: PickerEnvItem[] = []) => {
	if (envs.length > 0) {
		$envs.value = envs
	}
	const show = () => ($visible.value = true)
	const hide = () => ($visible.value = false)
	const toggle = () => ($visible.value = !$visible.value)
	const setCurrentEnv = (env: PickerEnvItem) => {
		$envs.value.forEach(item => {
			item.active = item.env === env.env
		})
		setStorage(CURRENT_STORAGE_ENV_KEY, env)
	}
	const setCurrentEnvByIndex = (index: number) => {
		const envConfig = $envs.value[index]
		if (!envConfig) return
		setCurrentEnv(envConfig)
	}
	const setCustomGatewayUrl = (url: string) => {
		const normalized = normalizeGatewayUrl(url)
		$customGatewayUrl.value = normalized
		if (normalized) {
			setStorage(CUSTOM_GATEWAY_URL_KEY, normalized)
		} else {
			removeStorage(CUSTOM_GATEWAY_URL_KEY)
		}
	}
	const clearCustomGatewayUrl = () => {
		setCustomGatewayUrl("")
	}
	const currentEnv = computed<PickerEnvItem | undefined>(
		() => $envs.value.filter(item => item.active)[0]
	)
	const mapColumns = computed(() => {
		return $envs.value.map(env => ({
			...env,
			className: env.active ? "text-[#2dd4bf] font-bold" : ""
		}))
	})
	const getCurrentEnvModule = (
		moduleName = "common"
	): EnvModuleConfig | undefined => {
		return currentEnv.value?.modules?.[moduleName]
	}
	return {
		visible: $visible,
		envs: $envs,
		customGatewayUrl: $customGatewayUrl,
		show,
		hide,
		toggle,
		currentEnv,
		mapColumns,
		setCurrentEnv,
		setCustomGatewayUrl,
		clearCustomGatewayUrl,
		getCurrentEnvModule,
		setCurrentEnvByIndex
	}
}

export default useEnvStore
