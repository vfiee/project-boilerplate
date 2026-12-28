import { applyDecorators } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocGuard,
	DocRequest,
	DocResponse
} from "src/common/doc/decorators/doc.decorator"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "src/common/doc/enums/doc.enum"
import { UserUpdateClaimUsernameRequestDto } from "src/modules/user/dtos/request/user.update-claim-username.dto"
import { UserUpdateMobileNumberRequestDto } from "src/modules/user/dtos/request/user.update-mobile-number.request.dto"

export function UserUserDeleteDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "用户删除自己的账户"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true }),
		DocResponse("user.delete")
	)
}

export function UserUserUpdateUsernameDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "用户更新用户名"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateClaimUsernameRequestDto
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true }),
		DocResponse("user.updateClaimUsername")
	)
}

export function UserUserUpdateMobileNumberDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "用户更新手机号码"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateMobileNumberRequestDto
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true }),
		DocResponse("user.updateMobileNumber")
	)
}
