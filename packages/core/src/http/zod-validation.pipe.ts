import {
	ArgumentMetadata,
	BadRequestException,
	Injectable,
	PipeTransform
} from "@nestjs/common"
import type { ZodType } from "zod"

export interface IZodValidationIssue {
	path: string
	message: string
	code: string
}

export interface IZodDtoMetatype {
	schema?: ZodType
}

@Injectable()
export class ZodValidationPipe<T = unknown> implements PipeTransform {
	constructor(private readonly schema?: ZodType<T>) {}

	transform(value: unknown, metadata?: ArgumentMetadata): T {
		const metatypeSchema = (metadata?.metatype as IZodDtoMetatype | undefined)
			?.schema
		const activeSchema = this.schema ?? metatypeSchema
		if (!activeSchema) {
			return value as T
		}

		const result = activeSchema.safeParse(value)
		if (result.success) {
			return result.data as T
		}

		const errors: IZodValidationIssue[] = result.error.issues.map(issue => ({
			path: issue.path.join("."),
			message: issue.message,
			code: issue.code
		}))

		throw new BadRequestException({
			message: "request.error.validation",
			errors
		})
	}
}
