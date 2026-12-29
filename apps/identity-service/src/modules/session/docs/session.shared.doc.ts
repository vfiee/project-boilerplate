import { applyDecorators } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocRequest,
	DocResponse,
	DocResponsePaging
} from "@boilerplate/core"
import { SessionDocParamsId } from "src/modules/session/constants/session.doc.constant"
import { SessionListResponseDto } from "src/modules/session/dtos/response/session.list.response.dto"

export function SessionSharedListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取用户所有会话"
		}),
		DocAuth({
			xApiKey: false,
			jwtAccessToken: true
		}),
		DocResponsePaging<SessionListResponseDto>("session.list", {
			dto: SessionListResponseDto
		})
	)
}

export function SessionSharedCurrentDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取当前设备会话详情"
		}),
		DocAuth({
			xApiKey: false,
			jwtAccessToken: true
		}),
		DocResponse<SessionListResponseDto>("session.current", {
			dto: SessionListResponseDto
		})
	)
}

export function SessionSharedRevokeDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "撤销用户会话"
		}),
		DocRequest({
			params: SessionDocParamsId
		}),
		DocAuth({
			xApiKey: false,
			jwtAccessToken: true
		}),
		DocResponse("session.revoke")
	)
}
