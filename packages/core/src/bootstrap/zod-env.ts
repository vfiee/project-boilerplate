import type { ZodType } from "zod"

/**
 * Validate environment variables using a Zod schema.
 * Throws a readable Error listing all invalid or missing keys on failure.
 */
export function validateEnvWithZod<T>(
	serviceName: string,
	schema: ZodType<T>,
	env: NodeJS.ProcessEnv = process.env
): T {
	const result = schema.safeParse(env)
	if (result.success) {
		return result.data
	}

	const details = result.error.issues
		.map(issue => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
		.join("; ")

	throw new Error(`[${serviceName}] Invalid environment variables: ${details}`)
}
