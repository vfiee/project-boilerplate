import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsNotEmpty } from "class-validator"
import { DateGreaterThanEqual } from "@boilerplate/nest-kit"
import { GreaterThanEqualOtherProperty } from "@boilerplate/nest-kit"

export class ApiKeyUpdateDateRequestDto {
	@ApiProperty({
		description: "Api Key start date",
		example: faker.date.recent(),
		required: false
	})
	@DateGreaterThanEqual(new Date())
	@Type(() => Date)
	@IsNotEmpty()
	startDate: Date

	@ApiProperty({
		description: "Api Key end date",
		example: faker.date.recent(),
		required: false
	})
	@GreaterThanEqualOtherProperty("startDate")
	@Type(() => Date)
	@IsNotEmpty()
	endDate: Date
}
