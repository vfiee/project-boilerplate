import { ApiProperty } from "@nestjs/swagger"

export class UserUploadAvatarResponseDto {
	@ApiProperty({
		required: true,
		type: String
	})
	url: string
}
