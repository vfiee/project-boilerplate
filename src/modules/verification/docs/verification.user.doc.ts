import { applyDecorators, HttpStatus } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocGuard,
	DocRequest,
	DocResponse
} from "src/common/doc/decorators/doc.decorator"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "src/common/doc/enums/doc.enum"
import { VerificationVerifyRequestDto } from "src/modules/verification/dtos/request/verification.verify.request.dto"
import { VerificationResponse } from "src/modules/verification/dtos/response/verification.response"

export function VerificationAdminGetEmailDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取激活的邮箱验证"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true }),
		DocResponse<VerificationResponse>("verification.getEmail", {
			dto: VerificationResponse
		})
	)
}

export function VerificationAdminGetMobileNumberDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取激活的手机号码验证"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true, policy: true }),
		DocResponse<VerificationResponse>("verification.getMobileNumber", {
			dto: VerificationResponse
		})
	)
}

export function VerificationAdminResendEmailDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "请求邮箱验证OTP"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true }),
		DocResponse<VerificationResponse>("verification.requestEmail", {
			dto: VerificationResponse,
			httpStatus: HttpStatus.CREATED
		})
	)
}

export function VerificationAdminResendMobileNumberDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "请求手机号码验证OTP"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocGuard({ role: true }),
		DocResponse<VerificationResponse>("verification.requestMobileNumber", {
			dto: VerificationResponse,
			httpStatus: HttpStatus.CREATED
		})
	)
}

export function VerificationAdminVerifyEmailDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "验证用户邮箱"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: VerificationVerifyRequestDto
		}),
		DocGuard({ role: true }),
		DocResponse("verification.verifyEmail")
	)
}

export function VerificationAdminVerifyMobileNumberDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "验证用户手机号码"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: VerificationVerifyRequestDto
		}),
		DocGuard({ role: true }),
		DocResponse("verification.verifyMobileNumber")
	)
}