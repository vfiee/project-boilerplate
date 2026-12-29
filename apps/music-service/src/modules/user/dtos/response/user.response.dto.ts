import {
	ENUM_MUSIC_AUDIO_QUALITY,
	ENUM_MUSIC_USER_STATUS
} from "../../enums/user.enum"

export class MusicUserStatsResponseDto {
	playlistCount: number
	likedTrackCount: number
	listenSeconds: number
}

export class MusicUserPreferencesResponseDto {
	audioQuality: ENUM_MUSIC_AUDIO_QUALITY
	language: string
	autoplay: boolean
	favoriteGenres: string[]
}

export class MusicUserPublicProfileResponseDto {
	userId: string
	nickname: string
	avatarKey?: string
	bio?: string
	stats: MusicUserStatsResponseDto
}

export class MusicUserMeResponseDto extends MusicUserPublicProfileResponseDto {
	region?: string
	status: ENUM_MUSIC_USER_STATUS
	preferences: MusicUserPreferencesResponseDto
}

export class MusicUserAdminResponseDto extends MusicUserMeResponseDto {
	_id: string
	tags: string[]
	createdAt?: Date
	updatedAt?: Date
}
