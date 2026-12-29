import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"
import {
	ActivityCreateResponse,
	ActivityCreateResponseSchema
} from "src/modules/activity/dtos/request/activity.create.response.dto"

export const ActivityCreateByAdminResponseSchema =
	ActivityCreateResponseSchema.extend({
		by: z.string().min(1)
	})

export class ActivityCreateByAdminResponse extends ActivityCreateResponse {
	static readonly schema = ActivityCreateByAdminResponseSchema

	@ApiProperty({
		required: true
	})
	by: string
}
