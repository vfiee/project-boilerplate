export const DANGEROUS_MONGO_OPERATORS = new Set([
	"$where",
	"$function",
	"$accumulator",
	"$expr"
])

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"])

export const DEFAULT_QUERY_TIMEOUT_MS = 10_000

/**
 * Escapes all RegExp metacharacters to prevent regex syntax crashes and ReDoS.
 */
export function escapeRegex(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Recursively removes prototype-pollution keys and dangerous server-side
 * JavaScript evaluation operators from user-influenced MongoDB filter objects.
 */
export function sanitizeMongoFilter<T>(input: T): T {
	if (input === null || typeof input !== "object") {
		return input
	}
	if (input instanceof Date || input instanceof RegExp) {
		return input
	}
	if (Array.isArray(input)) {
		return input.map(item => sanitizeMongoFilter(item)) as unknown as T
	}

	const result: Record<string, unknown> = {}
	for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
		if (FORBIDDEN_KEYS.has(key) || DANGEROUS_MONGO_OPERATORS.has(key)) {
			continue
		}
		result[key] = sanitizeMongoFilter(value)
	}
	return result as T
}

/**
 * Detects MongoDB duplicate key errors (code 11000).
 */
export function isDuplicateKeyError(err: unknown): boolean {
	return (
		typeof err === "object" &&
		err !== null &&
		(err as { code?: unknown }).code === 11000
	)
}

/**
 * Extracts offending field names from a MongoDB duplicate key error (code 11000).
 */
export function getDuplicateKeyFields(err: unknown): string[] {
	if (!isDuplicateKeyError(err)) {
		return []
	}
	const keyPattern = (err as { keyPattern?: Record<string, unknown> })
		.keyPattern
	if (keyPattern && typeof keyPattern === "object") {
		return Object.keys(keyPattern)
	}
	const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue
	if (keyValue && typeof keyValue === "object") {
		return Object.keys(keyValue)
	}
	return []
}
