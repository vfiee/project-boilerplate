import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const ApiKeyUpdateDateRequestSchema = z
	.object({
		startDate: z.coerce.date(),
		endDate: z.coerce.date()
	})
	.refine(data => data.endDate >= data.startDate, {
		path: ["endDate"],
		message: "endDate must be greater than or equal to startDate"
	})

export class ApiKeyUpdateDateRequestDto {
	static readonly schema = ApiKeyUpdateDateRequestSchema

	@ApiProperty({
		description: "Api Key start date",
		example: faker.date.recent(),
		required: false
	})
	startDate: Date

	@ApiProperty({
		description: "Api Key end date",
		example: faker.date.recent(),
		required: false
	})
	endDate: Date
}
