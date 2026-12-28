import { ApiProperty, getSchemaPath, OmitType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { RoleGetResponseDto } from "src/modules/role/dtos/response/role.get.response.dto"
import { UserGetResponseDto } from "src/modules/user/dtos/response/user.get.response.dto"
import { UserMobileNumberResponseDto } from "src/modules/user/dtos/response/user.mobile-number.response.dto"

export class UserProfileResponseDto extends OmitType(UserGetResponseDto, [
	"roles",
	"mobileNumber"
] as const) {
	@ApiProperty({
		required: true,
		type: [RoleGetResponseDto],
		isArray: true
	})
	@Type(() => RoleGetResponseDto)
	roles: RoleGetResponseDto[]

	@ApiProperty({
		required: false,
		type: UserMobileNumberResponseDto,
		oneOf: [{ $ref: getSchemaPath(UserMobileNumberResponseDto) }]
	})
	@Type(() => UserMobileNumberResponseDto)
	mobileNumber?: UserMobileNumberResponseDto
}
