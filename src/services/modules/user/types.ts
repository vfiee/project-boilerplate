import type { AuthRoleType } from "../auth/types"

export type UserStatus = "ACTIVE" | "INACTIVE" | "BLOCKED"
export type UserGender = "MALE" | "FEMALE"
export type UserSignUpFrom = "ADMIN" | "PUBLIC" | "SEED"

export interface UserMobileNumberDto {
	number: string
	countryCode?: string
}

export interface UserVerificationDto {
	email: boolean
	emailVerifiedDate?: string
	mobileNumber: boolean
	mobileNumberVerifiedDate?: string
}

export interface UserProfileResponseDto {
	_id: string
	createdAt: string
	createdBy?: string
	updatedAt: string
	updatedBy?: string
	deleted: boolean
	deletedAt?: string
	deletedBy?: string
	name: string
	username: string
	email: string
	passwordExpired?: string
	passwordCreated?: string
	signUpDate?: string
	signUpFrom?: UserSignUpFrom
	status: UserStatus
	avatarUrl?: string
	photo?: {
		cdnUrl?: string
		completedUrl?: string
		[key: string]: unknown
	}
	gender?: UserGender
	country?: string
	verification?: UserVerificationDto
	roles?: Array<{ _id?: string; name?: string; type?: AuthRoleType }>
	mobileNumber?: UserMobileNumberDto
}

export interface UserUpdateProfileRequestDto {
	name?: string
	country?: string
	gender?: UserGender
	avatarUrl?: string
}

export interface StorageFileResponseDto {
	key: string
	cdnUrl?: string
	completedUrl?: string
	mime: string
	extension: string
	size: number
}
