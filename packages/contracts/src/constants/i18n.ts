export const SUPPORTED_LANGUAGES = ["zh-cn", "en"] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]
export const DEFAULT_LANGUAGE: SupportedLanguage = "zh-cn"
