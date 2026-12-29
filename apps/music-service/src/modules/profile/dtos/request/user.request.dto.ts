import { z } from "zod"
import {
	ENUM_MUSIC_AUDIO_QUALITY,
	ENUM_MUSIC_USER_STATUS
} from "../../enums/user.enum"

export const MusicUserUpdateProfileSchema = z.object({
	nickname: z.string().trim().min(1).max(64).optional(),
	avatarKey: z.string().trim().min(1).max(255).optional(),
	bio: z.string().max(200).optional(),
	region: z.string().max(64).optional()
})

export const MusicUserUpdatePreferencesSchema = z.object({
	audioQuality: z.enum(ENUM_MUSIC_AUDIO_QUALITY).optional(),
	language: z.string().max(16).optional(),
	autoplay: z.boolean().optional(),
	favoriteGenres: z.array(z.string()).optional()
})

export const MusicUserAdminUpdateSchema = MusicUserUpdateProfileSchema.extend({
	tags: z.array(z.string()).optional()
})

export const MusicUserAdminUpdateStatusSchema = z.object({
	status: z.enum(ENUM_MUSIC_USER_STATUS)
})

export const MusicUserAvatarPresignSchema = z.object({
	contentType: z.string().min(1),
	size: z
		.number()
		.int()
		.min(1)
		.max(5 * 1024 * 1024),
	extension: z.string().max(32).optional()
})

export const MusicUserListQuerySchema = z.object({
	search: z.string().optional(),
	status: z.enum(ENUM_MUSIC_USER_STATUS).optional(),
	page: z.coerce.number().int().min(1).optional(),
	perPage: z.coerce.number().int().min(1).max(100).optional()
})

export type MusicUserUpdateProfileRequestDto = z.infer<
	typeof MusicUserUpdateProfileSchema
>
export type MusicUserUpdatePreferencesRequestDto = z.infer<
	typeof MusicUserUpdatePreferencesSchema
>
export type MusicUserAdminUpdateRequestDto = z.infer<
	typeof MusicUserAdminUpdateSchema
>
export type MusicUserAdminUpdateStatusRequestDto = z.infer<
	typeof MusicUserAdminUpdateStatusSchema
>
export type MusicUserAvatarPresignRequestDto = z.infer<
	typeof MusicUserAvatarPresignSchema
>
export type MusicUserListQueryRequestDto = z.infer<
	typeof MusicUserListQuerySchema
>
