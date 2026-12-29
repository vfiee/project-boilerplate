export enum ENUM_STORAGE_FILE_STATUS {
	PENDING = "PENDING",
	UPLOADING = "UPLOADING",
	READY = "READY",
	ABORTED = "ABORTED",
	FAILED = "FAILED",
	EXPIRED = "EXPIRED"
}

export enum ENUM_STORAGE_UPLOAD_MODE {
	PRESIGN = "presign",
	MULTIPART = "multipart"
}

export enum ENUM_STORAGE_ACCESS {
	PUBLIC = "public",
	PRIVATE = "private"
}

export enum ENUM_STORAGE_BIZ {
	AVATAR = "avatar",
	COVER = "cover",
	AUDIO = "audio",
	VIDEO = "video",
	DOCUMENT = "document",
	COMMON = "common"
}
