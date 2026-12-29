import { applyDecorators } from "@nestjs/common"
import { Doc, DocAuth, DocRequest, DocResponse } from "@boilerplate/core"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "@boilerplate/core"
import { ResetPasswordDocParamsToken } from "src/modules/user/reset-password/constants/reset-password.doc.constant"
import { ResetPasswordCreateRequestDto } from "src/modules/user/reset-password/dtos/request/reset-password.create.request.dto"
import { ResetPasswordResetRequestDto } from "src/modules/user/reset-password/dtos/request/reset-password.reset.request.dto"
import { ResetPasswordVerifyRequestDto } from "src/modules/user/reset-password/dtos/request/reset-password.verify.request.dto"
import { ResetPasswordCreteResponseDto } from "src/modules/user/reset-password/dtos/response/reset-password.create.response.dto"

export function ResetPasswordPublicRequestDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "请求重置密码OTP"
		}),
		DocAuth({
			xApiKey: false
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: ResetPasswordCreateRequestDto
		}),
		DocResponse<ResetPasswordCreteResponseDto>("resetPassword.request", {
			dto: ResetPasswordCreteResponseDto
		})
	)
}

export function ResetPasswordPublicGetDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取重置密码信息"
		}),
		DocAuth({
			xApiKey: false
		}),
		DocRequest({
			params: ResetPasswordDocParamsToken
		}),
		DocResponse("resetPassword.get")
	)
}

export function ResetPasswordPublicVerifyDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "验证重置密码OTP"
		}),
		DocAuth({
			xApiKey: false
		}),
		DocRequest({
			params: ResetPasswordDocParamsToken,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: ResetPasswordVerifyRequestDto
		}),
		DocResponse("resetPassword.verify")
	)
}

export function ResetPasswordPublicResetDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "重置密码"
		}),
		DocAuth({
			xApiKey: false
		}),
		DocRequest({
			params: ResetPasswordDocParamsToken,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: ResetPasswordResetRequestDto
		}),
		DocResponse("resetPassword.reset")
	)
}
