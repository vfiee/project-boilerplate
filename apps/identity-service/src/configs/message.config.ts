import { registerAs } from "@nestjs/config"
import { ENUM_MESSAGE_LANGUAGE } from "@boilerplate/nest-kit"

export default registerAs("message", (): Record<string, any> => ({
	availableLanguage: Object.values(ENUM_MESSAGE_LANGUAGE),
	language: process.env.APP_LANGUAGE || ENUM_MESSAGE_LANGUAGE.ZH_CN
}))
