import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength,
	MinLength
} from "class-validator"

export class UserUpdateMobileNumberRequestDto {
	@ApiProperty({
		example: "CN",
		required: false,
		maxLength: 10
	})
	@IsString()
	@IsOptional()
	@MaxLength(10)
	countryCode?: string

	@ApiProperty({
		example: `628${faker.string.fromCharacters("1234567890", {
			min: 7,
			max: 11
		})}`,
		required: true,
		maxLength: 20,
		minLength: 8
	})
	@IsString()
	@IsNotEmpty()
	@MinLength(8)
	@MaxLength(22)
	number: string
}
