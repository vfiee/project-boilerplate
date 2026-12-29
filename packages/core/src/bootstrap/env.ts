import { DEFAULT_LANGUAGE } from "../../../contracts/src"
import { translateCommon } from "../i18n/i18n"

export function validateRequiredEnv(
	serviceName: string,
	requiredKeys: string[],
	env: NodeJS.ProcessEnv = process.env
): void {
	const missing = requiredKeys.filter(key => {
		const val = env[key]
		return val === undefined || val.trim().length === 0
	})
	if (missing.length > 0) {
		throw new Error(
			`[${serviceName}] ${translateCommon("missingRequiredEnv", DEFAULT_LANGUAGE)}: ${missing.join(", ")}`
		)
	}
}
