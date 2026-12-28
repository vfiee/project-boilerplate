import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString } from "class-validator"
import { ActivityCreateResponse } from "src/modules/activity/dtos/request/activity.create.response.dto"

export class ActivityCreateByAdminResponse extends ActivityCreateResponse {
	@ApiProperty({
		required: true
	})
	@IsString()
	@IsNotEmpty()
	by: string
}
