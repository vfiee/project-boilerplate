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
			`[${serviceName}] Missing required environment variables: ${missing.join(", ")}`
		)
	}
}
