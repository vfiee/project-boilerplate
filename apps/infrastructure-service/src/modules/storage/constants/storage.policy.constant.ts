import { ENUM_STORAGE_ACCESS, ENUM_STORAGE_BIZ } from "../enums/storage.enum"

export interface IStorageBizPolicy {
	access: ENUM_STORAGE_ACCESS
	maxSizeBytes: number
	allowedMimes: string[]
	prefix: string
}

const MB = 1024 * 1024
const GB = 1024 * MB

export const MIN_MULTIPART_PART_SIZE = 5 * MB
export const MAX_MULTIPART_PARTS = 10_000
export const MULTIPART_RECOMMEND_THRESHOLD = 20 * MB

export const STORAGE_POLICIES: Record<ENUM_STORAGE_BIZ, IStorageBizPolicy> = {
	[ENUM_STORAGE_BIZ.AVATAR]: {
		access: ENUM_STORAGE_ACCESS.PUBLIC,
		maxSizeBytes: 5 * MB,
		allowedMimes: ["image/jpeg", "image/png", "image/webp"],
		prefix: "public/avatar"
	},
	[ENUM_STORAGE_BIZ.COVER]: {
		access: ENUM_STORAGE_ACCESS.PUBLIC,
		maxSizeBytes: 10 * MB,
		allowedMimes: ["image/jpeg", "image/png", "image/webp"],
		prefix: "public/cover"
	},
	[ENUM_STORAGE_BIZ.AUDIO]: {
		access: ENUM_STORAGE_ACCESS.PRIVATE,
		maxSizeBytes: 500 * MB,
		allowedMimes: [
			"audio/mpeg",
			"audio/mp3",
			"audio/flac",
			"audio/wav",
			"audio/mp4",
			"audio/x-m4a"
		],
		prefix: "private/audio"
	},
	[ENUM_STORAGE_BIZ.VIDEO]: {
		access: ENUM_STORAGE_ACCESS.PRIVATE,
		maxSizeBytes: 2 * GB,
		allowedMimes: ["video/mp4", "video/quicktime", "video/webm"],
		prefix: "private/video"
	},
	[ENUM_STORAGE_BIZ.DOCUMENT]: {
		access: ENUM_STORAGE_ACCESS.PRIVATE,
		maxSizeBytes: 50 * MB,
		allowedMimes: [
			"application/pdf",
			"text/plain",
			"application/msword",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"application/vnd.ms-excel",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
		],
		prefix: "private/doc"
	},
	[ENUM_STORAGE_BIZ.COMMON]: {
		access: ENUM_STORAGE_ACCESS.PRIVATE,
		maxSizeBytes: 20 * MB,
		allowedMimes: [
			"image/jpeg",
			"image/png",
			"image/webp",
			"application/pdf",
			"text/plain",
			"application/zip"
		],
		prefix: "private/common"
	}
}
