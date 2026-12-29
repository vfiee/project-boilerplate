import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	Max,
	MaxLength,
	Min
} from "class-validator"
import {
	ENUM_MUSIC_AUDIO_QUALITY,
	ENUM_MUSIC_USER_STATUS
} from "../../enums/user.enum"

export class MusicUserUpdateProfileRequestDto {
	@IsOptional()
	@IsString()
	@MaxLength(64)
	nickname?: string

	@IsOptional()
	@IsString()
	@MaxLength(255)
	avatarKey?: string

	@IsOptional()
	@IsString()
	@MaxLength(200)
	bio?: string

	@IsOptional()
	@IsString()
	@MaxLength(64)
	region?: string
}

export class MusicUserUpdatePreferencesRequestDto {
	@IsOptional()
	@IsEnum(ENUM_MUSIC_AUDIO_QUALITY)
	audioQuality?: ENUM_MUSIC_AUDIO_QUALITY

	@IsOptional()
	@IsString()
	@MaxLength(16)
	language?: string

	@IsOptional()
	@IsBoolean()
	autoplay?: boolean

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	favoriteGenres?: string[]
}

export class MusicUserAdminUpdateRequestDto extends MusicUserUpdateProfileRequestDto {
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	tags?: string[]
}

export class MusicUserAdminUpdateStatusRequestDto {
	@IsNotEmpty()
	@IsEnum(ENUM_MUSIC_USER_STATUS)
	status: ENUM_MUSIC_USER_STATUS
}

export class MusicUserAvatarPresignRequestDto {
	@IsNotEmpty()
	@IsString()
	contentType: string

	@IsInt()
	@Min(1)
	@Max(5 * 1024 * 1024)
	size: number

	@IsOptional()
	@IsString()
	@MaxLength(32)
	extension?: string
}

export class MusicUserListQueryRequestDto {
	@IsOptional()
	@IsString()
	search?: string

	@IsOptional()
	@IsEnum(ENUM_MUSIC_USER_STATUS)
	status?: ENUM_MUSIC_USER_STATUS

	@IsOptional()
	@IsInt()
	@Min(1)
	page?: number

	@IsOptional()
	@IsInt()
	@Min(1)
	@Max(100)
	perPage?: number
}
