import { applyDecorators } from "@nestjs/common"
import { Doc, DocAuth, DocResponsePaging } from "@boilerplate/nest-kit"
import { ActivityListResponseDto } from "src/modules/activity/dtos/response/activity.list.response.dto"

export function ActivitySharedListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取用户所有活动"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocResponsePaging<ActivityListResponseDto>("activity.list", {
			dto: ActivityListResponseDto
		})
	)
}
