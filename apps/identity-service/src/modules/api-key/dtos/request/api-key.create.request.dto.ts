import { faker } from "@faker-js/faker"
import { ApiProperty, IntersectionType, PartialType } from "@nestjs/swagger"
import { z } from "zod"
import { ENUM_API_KEY_TYPE } from "src/modules/api-key/enums/api-key.enum"
import { ApiKeyUpdateDateRequestDto } from "src/modules/api-key/dtos/request/api-key.update-date.request.dto"
import {
	ApiKeyUpdateRequestDto,
	ApiKeyUpdateRequestSchema
} from "src/modules/api-key/dtos/request/api-key.update.request.dto"

export const ApiKeyCreateRequestSchema = ApiKeyUpdateRequestSchema.extend({
	type: z.enum(ENUM_API_KEY_TYPE),
	startDate: z.coerce.date().optional(),
	endDate: z.coerce.date().optional()
})

export const ApiKeyCreateRawRequestSchema = ApiKeyCreateRequestSchema.extend({
	key: z.string().min(1).max(50),
	secret: z.string().min(1).max(100)
})

export class ApiKeyCreateRequestDto extends IntersectionType(
	ApiKeyUpdateRequestDto,
	PartialType(ApiKeyUpdateDateRequestDto)
) {
	static readonly schema = ApiKeyCreateRequestSchema

	@ApiProperty({
		description: "Api Key name",
		example: ENUM_API_KEY_TYPE.DEFAULT,
		required: true,
		enum: ENUM_API_KEY_TYPE
	})
	type: ENUM_API_KEY_TYPE
}

export class ApiKeyCreateRawRequestDto extends ApiKeyCreateRequestDto {
	static readonly schema = ApiKeyCreateRawRequestSchema

	@ApiProperty({
		name: "key",
		example: faker.string.alphanumeric(10),
		required: true
	})
	key: string

	@ApiProperty({
		name: "secret",
		example: faker.string.alphanumeric(20),
		required: true
	})
	secret: string
}
