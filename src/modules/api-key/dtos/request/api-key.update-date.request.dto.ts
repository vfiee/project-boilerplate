import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsNotEmpty } from "class-validator"
import { DateGreaterThanEqual } from "src/common/request/validations/request.date-greater-than.validation"
import { GreaterThanEqualOtherProperty } from "src/common/request/validations/request.greater-than-other-property.validation"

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
