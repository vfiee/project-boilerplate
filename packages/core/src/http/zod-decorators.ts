import {
	Body,
	createParamDecorator,
	ExecutionContext,
	Param,
	Query
} from "@nestjs/common"
import type { ZodType } from "zod"
import { ZodValidationPipe } from "./zod-validation.pipe"

/**
 * Extract and validate request body using a Zod schema.
 */
export function ZodBody<T>(schema: ZodType<T>): ParameterDecorator {
	return Body(new ZodValidationPipe(schema))
}

/**
 * Extract and validate query string parameters using a Zod schema.
 */
export function ZodQuery<T>(schema: ZodType<T>): ParameterDecorator {
	return Query(new ZodValidationPipe(schema))
}

/**
 * Extract and validate route params object using a Zod schema.
 */
export function ZodParams<T>(schema: ZodType<T>): ParameterDecorator {
	return Param(new ZodValidationPipe(schema))
}

/**
 * Extract and validate a single named route param using a Zod schema.
 */
export function ZodParam<T>(
	key: string,
	schema: ZodType<T>
): ParameterDecorator {
	return Param(key, new ZodValidationPipe(schema))
}

/**
 * Extract and validate an uploaded single file (`req.file`) using a Zod schema.
 */
export const ZodFile = <T>(schema: ZodType<T>): ParameterDecorator =>
	createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
		const req = ctx.switchToHttp().getRequest()
		return new ZodValidationPipe(schema).transform(req?.file)
	})()

/**
 * Extract and validate uploaded multiple files (`req.files`) using a Zod schema.
 */
export const ZodFiles = <T>(schema: ZodType<T>): ParameterDecorator =>
	createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
		const req = ctx.switchToHttp().getRequest()
		return new ZodValidationPipe(schema).transform(req?.files)
	})()

/**
 * Extract and validate request headers (`req.headers`) using a Zod schema.
 */
export const ZodHeaders = <T>(schema: ZodType<T>): ParameterDecorator =>
	createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
		const req = ctx.switchToHttp().getRequest()
		return new ZodValidationPipe(schema).transform(req?.headers)
	})()
