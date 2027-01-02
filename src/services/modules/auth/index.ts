import { axios } from "../../axios"
import type {
	AuthLoginRequestDto,
	AuthSignUpRequestDto,
	AuthTokenResponseDto,
	ResetPasswordRequestDto,
	ResetPasswordResetRequestDto,
	ResetPasswordResponseDto,
	ResetPasswordVerifyRequestDto,
	SessionItemDto,
	SessionListQuery,
	SessionPaginationResponse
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

/** 请求重置密码 OTP */
export function requestResetPassword(
	data: ResetPasswordRequestDto
): Promise<ResetPasswordResponseDto> {
	return axios.post("/reset-password/request", data, {
		module: "auth",
		skipAuth: true
	})
}

/** 获取/校验重置密码信息 */
export function getResetPassword(
	token: string
): Promise<ResetPasswordResponseDto> {
	return axios.post(
		`/reset-password/get/${encodeURIComponent(token)}`,
		undefined,
		{
			module: "auth",
			skipAuth: true
		}
	)
}

/** 校验重置密码 OTP */
export function verifyResetPassword(
	token: string,
	data: ResetPasswordVerifyRequestDto
): Promise<void> {
	return axios.post(
		`/reset-password/verify/${encodeURIComponent(token)}`,
		data,
		{
			module: "auth",
			skipAuth: true
		}
	)
}

/** 提交新密码完成重置 */
export function confirmResetPassword(
	token: string,
	data: ResetPasswordResetRequestDto
): Promise<void> {
	return axios.post(
		`/reset-password/reset/${encodeURIComponent(token)}`,
		data,
		{
			module: "auth",
			skipAuth: true
		}
	)
}

/** 退出所有设备（撤销该用户全部会话） */
export function logoutAllDevices(): Promise<void> {
	return axios.post("/auth/logout-all", undefined, {
		module: "auth",
		showError: false
	})
}

/** 获取当前设备会话 */
export function fetchCurrentSession(): Promise<SessionItemDto> {
	return axios.get("/session/current", {
		module: "auth"
	})
}

/** 分页获取设备会话列表 */
export function fetchSessionList(
	params: SessionListQuery = {},
	signal?: AbortSignal
): Promise<SessionPaginationResponse> {
	return axios.get("/session/list", {
		module: "auth",
		preservePagination: true,
		params,
		signal
	})
}

/** 撤销指定设备会话 */
export function revokeSession(sessionId: string): Promise<void> {
	return axios.delete(`/session/revoke/${encodeURIComponent(sessionId)}`, {
		module: "auth"
	})
}
