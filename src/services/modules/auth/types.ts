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
