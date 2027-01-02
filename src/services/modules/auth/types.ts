export type AuthRoleType = "SUPER_ADMIN" | "ADMIN" | "USER"

export type RegisterSource =
	| "web"
	| "pc"
	| "android"
	| "ios"
	| "admin"
	| "music"
	| "unknown"

export interface IdentityResponse<T = undefined> {
	statusCode: number
	message: string
	_metadata?: Record<string, unknown>
	data?: T
}

export interface AuthLoginRequestDto {
	email: string
	password: string
}

export interface AuthTokenResponseDto {
	tokenType: string
	roleType: AuthRoleType
	expiresIn: number
	accessToken: string
	refreshToken: string
}

export interface AuthSignUpRequestDto {
	email: string
	name: string
	country?: string
	password: string
	registerSource?: RegisterSource
}

export interface ResetPasswordRequestDto {
	email: string
}

export interface ResetPasswordResponseDto {
	expiredDate: string
	to: string
	token: string
	url: string
}

export interface ResetPasswordVerifyRequestDto {
	otp: string
}

export interface ResetPasswordResetRequestDto {
	newPassword: string
}

export type SessionStatus = "ACTIVE" | "REVOKED"

export interface SessionItemDto {
	_id: string
	user: string
	expiredAt: string
	revokeAt?: string
	status: SessionStatus
	ip: string
	hostname: string
	protocol: string
	originalUrl: string
	method: string
	userAgent?: string
	createdAt?: string
}

export interface SessionListQuery {
	page?: number
	perPage?: number
}

export interface SessionPaginationMeta {
	total: number
	totalPage: number
	perPage?: number
	page?: number
}

export interface SessionPaginationResponse {
	statusCode?: number
	message?: string
	data: SessionItemDto[]
	_pagination?: SessionPaginationMeta
	_metadata?: {
		pagination?: SessionPaginationMeta
		[key: string]: unknown
	}
}
