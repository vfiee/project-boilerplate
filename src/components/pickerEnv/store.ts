import type { EnvItemConfig, EnvModuleConfig } from '@/config'
import { getStorage, setStorage } from '@/utils'
import { computed, ref } from 'vue'

export interface PickerEnvItem extends EnvItemConfig {
  active?: boolean
}

const { APP_ENV } = import.meta.env

const CURRENT_STORAGE_ENV_KEY = 'ENV_CONFIG_CURRENT_ENV_KEY'

export function setActiveEnv(
  envs: PickerEnvItem[],
  index: number
): PickerEnvItem[] {
  for (let i = 0; i < envs.length; i++) {
    envs[i].active = i === index
    setStorage(CURRENT_STORAGE_ENV_KEY, envs[index])
  }
  return envs
}

export function getEnvs(configs: PickerEnvItem[]): PickerEnvItem[] {
  const storageEnv = getStorage<PickerEnvItem>(CURRENT_STORAGE_ENV_KEY)
  if (storageEnv) {
    const index = configs.findIndex((config) => config.env === storageEnv.env)
    if (
      index !== -1 &&
      JSON.stringify(storageEnv) === JSON.stringify(configs[index])
    ) {
      return configs
    }
    return setActiveEnv(configs, index === -1 ? 0 : index)
  }
  const activeIndex = configs.findIndex((config) => !!config.active)
  if (activeIndex !== -1) {
    return setActiveEnv(configs, activeIndex)
  }
  const targetEnv = APP_ENV || 'production'
  const envIndex = configs.findIndex((config) => config.env === targetEnv)
  return setActiveEnv(configs, envIndex === -1 ? 0 : envIndex)
}

const $visible = ref(false)
const $envs = ref<PickerEnvItem[]>([])

export const useEnvStore = (envs: PickerEnvItem[] = []) => {
  if (envs.length > 0) {
    $envs.value = envs
  }
  const show = () => ($visible.value = true)
  const hide = () => ($visible.value = false)
  const toggle = () => ($visible.value = !$visible.value)
  const setCurrentEnv = (env: PickerEnvItem) => {
    $envs.value.forEach((item) => {
      item.active = item.env === env.env
    })
    setStorage(CURRENT_STORAGE_ENV_KEY, env)
  }
  const setCurrentEnvByIndex = (index: number) => {
    const envConfig = $envs.value[index]
    if (!envConfig) return
    setCurrentEnv(envConfig)
  }
  const currentEnv = computed<PickerEnvItem | undefined>(
    () => $envs.value.filter((item) => item.active)[0]
  )
  const mapColumns = computed(() => {
    return $envs.value.map((env) => ({
      ...env,
      className: env.active ? 'text-[#2dd4bf] font-bold' : ''
    }))
  })
  const getCurrentEnvModule = (
    moduleName = 'common'
  ): EnvModuleConfig | undefined => {
    return currentEnv.value?.modules?.[moduleName]
  }
  return {
    visible: $visible,
    envs: $envs,
    show,
    hide,
    toggle,
    currentEnv,
    mapColumns,
    setCurrentEnv,
    getCurrentEnvModule,
    setCurrentEnvByIndex
  }
}

export default useEnvStore
