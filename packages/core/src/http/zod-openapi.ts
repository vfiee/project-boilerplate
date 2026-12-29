import { z, type ZodType } from "zod"

/**
 * Convert a Zod v4 schema to an OpenAPI-compatible JSON Schema object
 * (strips the top-level `$schema` keyword for NestJS Swagger compatibility).
 */
export function zodToOpenApiSchema(schema: ZodType): Record<string, unknown> {
	const jsonSchema = z.toJSONSchema(schema) as Record<string, unknown>
	const { $schema: _ignored, ...rest } = jsonSchema
	return rest
}
