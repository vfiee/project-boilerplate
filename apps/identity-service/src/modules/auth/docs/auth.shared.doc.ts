import { applyDecorators } from "@nestjs/common"
import { Doc, DocAuth, DocRequest, DocResponse } from "@boilerplate/nest-kit"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "@boilerplate/nest-kit"
import { AuthChangePasswordRequestDto } from "src/modules/auth/dtos/request/auth.change-password.request.dto"
import { AuthRefreshResponseDto } from "src/modules/auth/dtos/response/auth.refresh.response.dto"

export function AuthSharedRefreshDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "刷新令牌"
		}),
		DocAuth({
			xApiKey: true,
			jwtRefreshToken: true
		}),
		DocResponse<AuthRefreshResponseDto>("auth.refresh", {
			dto: AuthRefreshResponseDto
		})
	)
}

export function AuthSharedChangePasswordDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "修改密码"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: AuthChangePasswordRequestDto
		}),
		DocResponse("auth.changePassword")
	)
}
