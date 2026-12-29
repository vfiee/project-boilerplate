import type { ThemeTabMode } from '@/config'
import { addColorAlpha, transformColorWithOpacity } from '@/utils'
import type { ExtractPropTypes, PropType } from 'vue'

/** The active color of the tab */
export const ACTIVE_COLOR = '#1890ff'

interface TabCssVarsProps {
  primaryColor: string
  primaryColor1: string
  primaryColor2: string
  primaryColorOpacity1: string
  primaryColorOpacity2: string
  primaryColorOpacity3: string
}

function createCssVars(vars: TabCssVarsProps): Record<string, string> {
  return {
    '--tabs-primary-color': vars.primaryColor,
    '--tabs-primary-color1': vars.primaryColor1,
    '--tabs-primary-color2': vars.primaryColor2,
    '--tabs-primary-color-opacity1': vars.primaryColorOpacity1,
    '--tabs-primary-color-opacity2': vars.primaryColorOpacity2,
    '--tabs-primary-color-opacity3': vars.primaryColorOpacity3
  }
}

export function createTabCssVars(primaryColor: string): Record<string, string> {
  return createCssVars({
    primaryColor,
    primaryColor1: transformColorWithOpacity(primaryColor, 0.1, '#ffffff'),
    primaryColor2: transformColorWithOpacity(primaryColor, 0.3, '#000000'),
    primaryColorOpacity1: addColorAlpha(primaryColor, 0.1),
    primaryColorOpacity2: addColorAlpha(primaryColor, 0.15),
    primaryColorOpacity3: addColorAlpha(primaryColor, 0.3)
  })
}

export const props = {
  darkMode: {
    type: Boolean
  },
  mode: {
    type: String as PropType<ThemeTabMode>,
    default: 'chrome'
  },
  commonClass: {
    type: String,
    default: 'transition-all-300'
  },
  buttonClass: {
    type: String,
    default: 'transition-all-300'
  },
  chromeClass: {
    type: String,
    default: 'transition-all-300'
  },
  active: {
    type: Boolean
  },
  activeColor: {
    type: String,
    default: ACTIVE_COLOR
  },
  closable: {
    type: Boolean,
    default: true
  }
}

export type PageTabProps = ExtractPropTypes<typeof props>
