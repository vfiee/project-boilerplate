import { STORAGE_THEME_SETTING, initThemeSetting, themeSettings } from '@/config'
import type { ThemeLayoutMode, ThemeScheme } from '@/config'
import { cloneDeep } from 'lodash-es'
import { setStorage } from '@/utils'
import {
  useEventListener,
  usePreferredColorScheme,
  useToggle
} from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref, toRefs, watch } from 'vue'
import {
  addThemeVarsToGlobal,
  createThemeToken,
  getAntdTheme,
  toggleAuxiliaryColorModes,
  toggleCssDarkMode
} from './share'
import type { ThemeColors } from './share'

export const useThemeStore = defineStore('theme', () => {
  const [themeDrawerVisible, toggleThemeDrawerVisible] = useToggle(false)
  const osTheme = usePreferredColorScheme()
  const settings = ref(initThemeSetting())

  const themeColors = computed<ThemeColors>(() => {
    const { themeColor, otherColor, isInfoFollowPrimary } = settings.value
    return {
      primary: themeColor,
      ...otherColor,
      info: isInfoFollowPrimary ? themeColor : otherColor.info
    }
  })

  const darkMode = computed<boolean>(() => {
    const themeScheme = settings.value.themeScheme
    if (themeScheme === 'auto') {
      return osTheme.value === 'dark'
    }
    return themeScheme === 'dark'
  })

  const grayscaleMode = computed<boolean>(() => settings.value.grayscale)
  const colorWeaknessMode = computed<boolean>(
    () => settings.value.colourWeakness
  )
  const antdTheme = computed(() =>
    getAntdTheme(themeColors.value, darkMode.value)
  )

  function setThemeScheme(themeScheme: ThemeScheme): void {
    settings.value.themeScheme = themeScheme
  }

  function setGrayscale(isGrayscale: boolean): void {
    settings.value.grayscale = Boolean(isGrayscale)
  }

  function setColourWeakness(isColourWeakness: boolean): void {
    settings.value.colourWeakness = Boolean(isColourWeakness)
  }

  function toggleThemeScheme(): void {
    const themeSchemes: ThemeScheme[] = ['light', 'dark', 'auto']

    const index = themeSchemes.findIndex(
      (item) => item === settings.value.themeScheme
    )

    const nextIndex = index === themeSchemes.length - 1 ? 0 : index + 1

    const nextThemeScheme = themeSchemes[nextIndex]

    setThemeScheme(nextThemeScheme)
  }

  function setThemeLayout(mode: ThemeLayoutMode): void {
    settings.value.layout.mode = mode
  }

  function setLayoutReverseHorizontalMix(reverse: boolean): void {
    settings.value.layout.reverseHorizontalMix = reverse
  }

  const settingsJson = computed(() => JSON.stringify(settings.value, null, 2))

  function resetStore(): void {
    settings.value = cloneDeep(themeSettings)
    cacheThemeSettings()
  }

  function cacheThemeSettings(): void {
    setStorage(STORAGE_THEME_SETTING, settings.value)
  }

  function setupThemeVarsToGlobal(): void {
    const { themeTokens, darkThemeTokens } = createThemeToken(
      themeColors.value,
      settings.value.tokens
    )
    addThemeVarsToGlobal(themeTokens, darkThemeTokens)
  }

  function updateThemeColors(key: keyof ThemeColors, color: string): void {
    if (key === 'primary') {
      settings.value.themeColor = color
    } else {
      settings.value.otherColor[key] = color
    }
  }

  watch(
    darkMode,
    (isDarkMode) => {
      toggleCssDarkMode(isDarkMode)
    },
    { immediate: true }
  )

  watch(
    themeColors,
    () => {
      setupThemeVarsToGlobal()
    },
    { immediate: true }
  )

  watch(
    [grayscaleMode, colorWeaknessMode],
    (val) => {
      toggleAuxiliaryColorModes(...val)
    },
    { immediate: true }
  )

  // cache theme settings when page is closed or refreshed
  useEventListener(window, 'beforeunload', () => {
    cacheThemeSettings()
  })

  return {
    ...toRefs(settings.value),
    themeColors,
    darkMode,
    grayscaleMode,
    colorWeaknessMode,
    antdTheme,
    updateThemeColors,
    setThemeScheme,
    setGrayscale,
    setColourWeakness,
    toggleThemeScheme,
    setThemeLayout,
    setLayoutReverseHorizontalMix,
    settingsJson,
    resetStore,
    themeDrawerVisible,
    toggleThemeDrawerVisible
  }
})
