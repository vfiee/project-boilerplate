import {
	DatabaseEntity,
	DatabaseEntityBase,
	DatabaseProp,
	DatabaseSchema,
	IDatabaseDocument
} from "@boilerplate/database"
import {
	ENUM_MUSIC_AUDIO_QUALITY,
	ENUM_MUSIC_USER_STATUS
} from "../../enums/user.enum"

export const MusicUserTableName = "MusicUserSettings"

export class MusicUserPreferences {
	@DatabaseProp({
		type: String,
		enum: ENUM_MUSIC_AUDIO_QUALITY,
		default: ENUM_MUSIC_AUDIO_QUALITY.STANDARD
	})
	audioQuality: ENUM_MUSIC_AUDIO_QUALITY

	@DatabaseProp({ type: String, default: "zh-cn" })
	language: string

	@DatabaseProp({ type: Boolean, default: true })
	autoplay: boolean

	@DatabaseProp({ type: [String], default: [] })
	favoriteGenres: string[]
}

export class MusicUserStats {
	@DatabaseProp({ type: Number, default: 0 })
	playlistCount: number

	@DatabaseProp({ type: Number, default: 0 })
	likedTrackCount: number

	@DatabaseProp({ type: Number, default: 0 })
	listenSeconds: number
}

@DatabaseEntity({ collection: MusicUserTableName })
export class MusicUserEntity extends DatabaseEntityBase {
	@DatabaseProp({
		type: String,
		required: true,
		unique: true,
		index: true,
		trim: true
	})
	userId: string

	@DatabaseProp({
		type: String,
		required: true,
		trim: true,
		maxlength: 64,
		default: "Music Listener"
	})
	nickname: string

	@DatabaseProp({ type: String, required: false, trim: true })
	avatarKey?: string

	@DatabaseProp({ type: String, required: false, maxlength: 200, default: "" })
	bio?: string

	@DatabaseProp({ type: String, required: false, maxlength: 64 })
	region?: string

	@DatabaseProp({
		type: String,
		enum: ENUM_MUSIC_USER_STATUS,
		default: ENUM_MUSIC_USER_STATUS.NORMAL,
		index: true
	})
	status: ENUM_MUSIC_USER_STATUS

	@DatabaseProp({ type: [String], default: [] })
	tags: string[]

	@DatabaseProp({
		type: Object,
		default: () => ({
			audioQuality: ENUM_MUSIC_AUDIO_QUALITY.STANDARD,
			language: "zh-cn",
			autoplay: true,
			favoriteGenres: []
		})
	})
	preferences: MusicUserPreferences

	@DatabaseProp({
		type: Object,
		default: () => ({
			playlistCount: 0,
			likedTrackCount: 0,
			listenSeconds: 0
		})
	})
	stats: MusicUserStats
}

export const MusicUserSchema = DatabaseSchema(MusicUserEntity)
export type MusicUserDoc = IDatabaseDocument<MusicUserEntity>
