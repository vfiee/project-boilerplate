import { faker } from "@faker-js/faker"
import { ApiHideProperty, ApiProperty, getSchemaPath } from "@nestjs/swagger"
import { Exclude, Type } from "class-transformer"
import { DatabaseDto } from "@boilerplate/database"
import { StorageFileResponseDto } from "@boilerplate/storage"
import { UserUpdateMobileNumberRequestDto } from "src/modules/user/dtos/request/user.update-mobile-number.request.dto"
import { UserVerificationResponseDto } from "src/modules/user/dtos/response/user.verification.response.dto"
import {
	ENUM_USER_GENDER,
	ENUM_USER_REGISTER_SOURCE,
	ENUM_USER_SIGN_UP_FROM,
	ENUM_USER_STATUS
} from "src/modules/user/enums/user.enum"

export class UserGetResponseDto extends DatabaseDto {
	@ApiProperty({
		required: true,
		maxLength: 100,
		minLength: 1
	})
	name: string

	@ApiProperty({
		required: true,
		maxLength: 50,
		minLength: 3
	})
	username: string

	@ApiProperty({
		required: false,
		type: UserUpdateMobileNumberRequestDto,
		oneOf: [{ $ref: getSchemaPath(UserUpdateMobileNumberRequestDto) }]
	})
	@Type(() => UserUpdateMobileNumberRequestDto)
	mobileNumber?: UserUpdateMobileNumberRequestDto

	@ApiProperty({
		required: true,
		example: faker.internet.email(),
		maxLength: 100
	})
	email: string

	@ApiProperty({
		required: true,
		example: [faker.string.uuid()],
		type: [String]
	})
	roles: string[]

	@ApiHideProperty()
	@Exclude()
	password: string

	@ApiProperty({
		required: true,
		example: faker.date.future()
	})
	passwordExpired: Date

	@ApiProperty({
		required: true,
		example: faker.date.past()
	})
	passwordCreated: Date

	@ApiHideProperty()
	@Exclude()
	passwordAttempt: number

	@ApiProperty({
		required: true,
		example: faker.date.recent()
	})
	signUpDate: Date

	@ApiProperty({
		required: true,
		example: ENUM_USER_SIGN_UP_FROM.ADMIN,
		enum: ENUM_USER_SIGN_UP_FROM
	})
	signUpFrom: ENUM_USER_SIGN_UP_FROM

	@ApiHideProperty()
	@Exclude()
	registerSource?: ENUM_USER_REGISTER_SOURCE

	@ApiHideProperty()
	@Exclude()
	salt: string

	@ApiProperty({
		required: true,
		example: ENUM_USER_STATUS.ACTIVE,
		enum: ENUM_USER_STATUS
	})
	status: ENUM_USER_STATUS

	@ApiProperty({
		required: false,
		type: StorageFileResponseDto,
		oneOf: [{ $ref: getSchemaPath(StorageFileResponseDto) }]
	})
	@Type(() => StorageFileResponseDto)
	photo?: StorageFileResponseDto

	@ApiProperty({
		example: ENUM_USER_GENDER.MALE,
		enum: ENUM_USER_GENDER,
		required: false
	})
	gender?: ENUM_USER_GENDER

	@ApiProperty({
		example: "CN",
		required: false
	})
	country?: string

	@ApiProperty({
		example: faker.person.lastName(),
		required: true,
		type: UserVerificationResponseDto,
		oneOf: [{ $ref: getSchemaPath(UserVerificationResponseDto) }]
	})
	@Type(() => UserVerificationResponseDto)
	verification: UserVerificationResponseDto
}
