import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"

export class UserMobileNumberResponseDto {
	@ApiProperty({
		example: `8${faker.string.fromCharacters("1234567890", {
			min: 7,
			max: 11
		})}`,
		required: true,
		maxLength: 20,
		minLength: 8
	})
	number: string

	@ApiProperty({
		required: false,
		example: "CN"
	})
	countryCode?: string
}
