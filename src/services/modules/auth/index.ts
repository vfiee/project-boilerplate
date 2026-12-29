import { axios } from "../../axios"
import type {
	AuthLoginRequestDto,
	AuthSignUpRequestDto,
	AuthTokenResponseDto
} from "./types"

export * from "./types"

/** 邮箱和密码登录 */
export function loginByCredential(
	data: AuthLoginRequestDto
): Promise<AuthTokenResponseDto> {
	return axios.post("/auth/login/credential", data, {
		module: "auth",
		skipAuth: true
	})
}

/** 注册 */
export function signUp(data: AuthSignUpRequestDto): Promise<void> {
	return axios.post("/auth/sign-up", data, {
		module: "auth",
		skipAuth: true
	})
}

/** 刷新令牌 */
export function refreshAuthToken(): Promise<AuthTokenResponseDto> {
	return axios.post("/auth/refresh", undefined, {
		module: "auth",
		useRefreshToken: true,
		showError: false
	})
}

/** 退出登录（撤销当前会话） */
export function logoutCurrent(): Promise<void> {
	return axios.post("/auth/logout", undefined, {
		module: "auth",
		showError: false
	})
}
