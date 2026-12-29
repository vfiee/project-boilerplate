import { ENUM_DOC_REQUEST_BODY_TYPE } from "@boilerplate/core"
import { AuthChangePasswordRequestDto } from "@app/modules/auth/dtos/request/auth.change-password.request.dto"
import { AuthLoginRequestDto } from "@app/modules/auth/dtos/request/auth.login.request.dto"
import { AuthSignUpRequestDto } from "@app/modules/auth/dtos/request/auth.sign-up.request.dto"
import { AuthLoginResponseDto } from "@app/modules/auth/dtos/response/auth.login.response.dto"
import { AuthRefreshResponseDto } from "@app/modules/auth/dtos/response/auth.refresh.response.dto"
import { applyDecorators, HttpStatus } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocGuard,
	DocRequest,
	DocResponse
} from "@boilerplate/core"
import { UserDocParamsId } from "src/modules/user/constants/user.doc.constant"

export function AuthAdminUpdatePasswordDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "管理员更新用户密码"
		}),
		DocRequest({
			params: UserDocParamsId
		}),
		DocAuth({
			xApiKey: false,
			jwtAccessToken: true
		}),
		DocGuard({ role: true, policy: true }),
		DocResponse("auth.updatePassword")
	)
}

export function AuthAdminLoginCredentialDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "使用邮箱和密码登录"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: AuthLoginRequestDto
		}),
		DocResponse<AuthLoginResponseDto>("auth.loginWithCredential", {
			dto: AuthLoginResponseDto
		})
	)
}

export function AuthAdminLoginSocialGoogleDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "使用社交google登录"
		}),
		DocAuth({ xApiKey: false, google: true }),
		DocResponse<AuthLoginResponseDto>("auth.loginWithSocialGoogle", {
			dto: AuthLoginResponseDto
		})
	)
}

export function AuthAdminLoginSocialAppleDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "使用社交apple登录"
		}),
		DocAuth({ xApiKey: false, apple: true }),
		DocResponse<AuthLoginResponseDto>("auth.loginWithSocialApple", {
			dto: AuthLoginResponseDto
		})
	)
}

export function AuthAdminSignUpDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "注册"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: AuthSignUpRequestDto
		}),
		DocResponse("auth.signUp", {
			httpStatus: HttpStatus.CREATED
		})
	)
}

export function AuthAdminRefreshDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "刷新令牌"
		}),
		DocAuth({
			xApiKey: false,
			jwtRefreshToken: true
		}),
		DocResponse<AuthRefreshResponseDto>("auth.refresh", {
			dto: AuthRefreshResponseDto
		})
	)
}

export function AuthAdminLogoutDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "退出登录（撤销当前会话）"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("auth.logout")
	)
}

export function AuthAdminLogoutAllDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "退出所有设备（撤销当前用户全部活跃会话）"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("auth.logoutAll")
	)
}

export function AuthAdminChangePasswordDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "修改密码"
		}),
		DocAuth({
			xApiKey: false,
			jwtAccessToken: true
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: AuthChangePasswordRequestDto
		}),
		DocResponse("auth.changePassword")
	)
}
