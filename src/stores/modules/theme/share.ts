import { themeSettings } from '@/config'
import type { AppThemeSettings } from '@/config'
import { themeVars } from '@/config/theme/vars'
import {
  getHex,
  getHsv,
  getHue,
  getRgbOfColor,
  getSaturation,
  getValue,
  isValidColor,
  lightColorCount,
  mixColor
} from '@/utils'
import { theme } from 'ant-design-vue'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'
import type { AnyColor, HsvColor } from 'colord'

const DARK_CLASS = 'dark'

export interface ThemeColors {
  primary: string
  info: string
  success: string
  warning: string
  error: string
}

interface ThemeTokenMap {
  colors: Record<string, string>
  boxShadow: Record<string, string>
}

export function getAntdTheme(
  colors: ThemeColors,
  darkMode: boolean
): ThemeConfig {
  const { defaultAlgorithm, darkAlgorithm } = theme
  const { primary, info, success, warning, error } = colors

  return {
    token: {
      colorPrimary: primary,
      colorInfo: info,
      colorSuccess: success,
      colorWarning: warning,
      colorError: error
    },
    algorithm: [darkMode ? darkAlgorithm : defaultAlgorithm]
  }
}

export function getAntDPaletteColorByIndex(
  color: AnyColor,
  index: number
): string {
  if (!isValidColor(color)) {
    throw new Error('invalid input color value')
  }

  if (index === 6) {
    return getHex(color)
  }

  const isLight = index < 6
  const hsv = getHsv(color)
  const i = isLight ? lightColorCount + 1 - index : index - lightColorCount - 1

  const newHsv: HsvColor = {
    h: getHue(hsv, i, isLight),
    s: getSaturation(hsv, i, isLight),
    v: getValue(hsv, i, isLight)
  }

  return getHex(newHsv)
}

export function getAntDColorPalette(
  color: AnyColor,
  darkTheme = false,
  darkThemeMixColor = '#141414'
): string[] {
  const indexes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

  const patterns = indexes.map((index) =>
    getAntDPaletteColorByIndex(color, index)
  )

  const darkColorMap = [
    { index: 7, opacity: 0.15 },
    { index: 6, opacity: 0.25 },
    { index: 5, opacity: 0.3 },
    { index: 5, opacity: 0.45 },
    { index: 5, opacity: 0.65 },
    { index: 5, opacity: 0.85 },
    { index: 5, opacity: 0.9 },
    { index: 4, opacity: 0.93 },
    { index: 3, opacity: 0.95 },
    { index: 2, opacity: 0.97 },
    { index: 1, opacity: 0.98 }
  ]

  if (darkTheme) {
    const darkPatterns = darkColorMap.map(({ index, opacity }) => {
      return mixColor(darkThemeMixColor, patterns[index], opacity)
    })

    return darkPatterns.map((item) => getHex(item))
  }

  return patterns
}

export function getColorPalette(color: AnyColor): Map<number, string> {
  const colorMap = new Map<number, string>()

  const colors = getAntDColorPalette(color)

  const colorNumbers = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

  colorNumbers.forEach((number, index) => {
    colorMap.set(number, colors[index])
  })

  return colorMap
}

function createThemePaletteColors(colors: ThemeColors): Record<string, string> {
  const colorKeys = Object.keys(colors) as (keyof ThemeColors)[]
  const colorPaletteVar: Record<string, string> = {}

  colorKeys.forEach((key) => {
    const colorMap = getColorPalette(colors[key])

    colorPaletteVar[key] = colorMap.get(500) ?? colors[key]

    colorMap.forEach((hex, number) => {
      colorPaletteVar[`${key}-${number}`] = hex
    })
  })

  return colorPaletteVar
}

export function createThemeToken(
  colors: ThemeColors,
  tokens?: AppThemeSettings['tokens']
): { themeTokens: ThemeTokenMap; darkThemeTokens: ThemeTokenMap } {
  const paletteColors = createThemePaletteColors(colors)

  const { light, dark } = tokens || themeSettings.tokens

  const themeTokens: ThemeTokenMap = {
    colors: {
      ...paletteColors,
      nprogress: paletteColors.primary,
      ...light.colors
    },
    boxShadow: {
      ...light.boxShadow
    }
  }

  const darkThemeTokens: ThemeTokenMap = {
    colors: {
      ...themeTokens.colors,
      ...dark?.colors
    },
    boxShadow: {
      ...themeTokens.boxShadow
    }
  }

  return {
    themeTokens,
    darkThemeTokens
  }
}

function getCssVarByTokens(tokens: ThemeTokenMap): string {
  const styles: string[] = []

  function removeVarPrefix(value: string): string {
    return value.replace('var(', '').replace(')', '')
  }

  function removeRgbPrefix(value: string): string {
    return value.replace('rgb(', '').replace(')', '')
  }

  for (const [key, tokenValues] of Object.entries(themeVars)) {
    const tokenSection = tokens[key as keyof ThemeTokenMap]
    for (const [tokenKey, tokenValue] of Object.entries(tokenValues)) {
      let cssVarsKey = removeVarPrefix(tokenValue)
      let cssValue = tokenSection[tokenKey]

      if (key === 'colors' && cssValue) {
        cssVarsKey = removeRgbPrefix(cssVarsKey)
        const { r, g, b } = getRgbOfColor(cssValue)
        cssValue = `${r} ${g} ${b}`
      }

      styles.push(`${cssVarsKey}: ${cssValue}`)
    }
  }

  return styles.join(';')
}

export function addThemeVarsToGlobal(
  tokens: ThemeTokenMap,
  darkTokens: ThemeTokenMap
): void {
  const cssVarStr = getCssVarByTokens(tokens)
  const darkCssVarStr = getCssVarByTokens(darkTokens)

  const css = `
    :root {
      ${cssVarStr}
    }
  `

  const darkCss = `
    html.${DARK_CLASS} {
      ${darkCssVarStr}
    }
  `

  const styleId = 'theme-vars'

  const style =
    document.querySelector(`#${styleId}`) || document.createElement('style')

  style.id = styleId

  style.textContent = css + darkCss

  document.head.appendChild(style)
}

export function toggleAuxiliaryColorModes(
  grayscaleMode = false,
  colourWeakness = false
): void {
  const htmlElement = document.documentElement
  htmlElement.style.filter = [
    grayscaleMode ? 'grayscale(100%)' : '',
    colourWeakness ? 'invert(80%)' : ''
  ]
    .filter(Boolean)
    .join(' ')
}

export function toggleCssDarkMode(darkMode = false): void {
  const { add, remove } = toggleHtmlClass(DARK_CLASS)

  if (darkMode) {
    add()
  } else {
    remove()
  }
}

export function toggleHtmlClass(className: string): {
  add: () => void
  remove: () => void
} {
  function add() {
    document.documentElement.classList.add(className)
  }

  function remove() {
    document.documentElement.classList.remove(className)
  }

  return {
    add,
    remove
  }
}
