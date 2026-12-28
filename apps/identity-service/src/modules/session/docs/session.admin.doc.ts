import { applyDecorators } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocGuard,
	DocRequest,
	DocResponse,
	DocResponsePaging
} from "src/common/doc/decorators/doc.decorator"
import { SessionDocParamsId } from "src/modules/session/constants/session.doc.constant"
import { SessionListResponseDto } from "src/modules/session/dtos/response/session.list.response.dto"
import { UserDocParamsId } from "src/modules/user/constants/user.doc.constant"

export function SessionAdminListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取用户所有会话"
		}),
		DocRequest({
			params: UserDocParamsId
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true, policy: true }),
		DocResponsePaging<SessionListResponseDto>("session.list", {
			dto: SessionListResponseDto
		})
	)
}

export function SessionAdminRevokeDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "撤销用户会话"
		}),
		DocRequest({
			params: [...SessionDocParamsId, ...UserDocParamsId]
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocResponse("session.revoke")
	)
}
