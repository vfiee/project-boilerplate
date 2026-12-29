import {
	DatabaseEntity,
	DatabaseEntityBase,
	DatabaseProp,
	DatabaseSchema,
	IDatabaseDocument
} from "@boilerplate/database"
import {
	ENUM_STORAGE_ACCESS,
	ENUM_STORAGE_BIZ,
	ENUM_STORAGE_FILE_STATUS,
	ENUM_STORAGE_UPLOAD_MODE
} from "../../enums/storage.enum"

export const StorageFileTableName = "StorageFiles"

@DatabaseEntity({ collection: StorageFileTableName })
export class StorageFileEntity extends DatabaseEntityBase {
	@DatabaseProp({
		type: String,
		required: true,
		enum: ENUM_STORAGE_BIZ,
		index: true
	})
	biz: ENUM_STORAGE_BIZ

	@DatabaseProp({
		type: String,
		required: true,
		index: true,
		trim: true
	})
	ownerId: string

	@DatabaseProp({
		type: String,
		required: true,
		enum: ["s3", "local"]
	})
	driver: "s3" | "local"

	@DatabaseProp({ type: String, required: false, default: "" })
	bucket: string

	@DatabaseProp({
		type: String,
		required: true,
		unique: true,
		index: true,
		trim: true
	})
	key: string

	@DatabaseProp({
		type: String,
		required: true,
		enum: ENUM_STORAGE_ACCESS
	})
	access: ENUM_STORAGE_ACCESS

	@DatabaseProp({ type: String, required: true, maxlength: 255 })
	originalName: string

	@DatabaseProp({ type: String, required: true, maxlength: 128 })
	mime: string

	@DatabaseProp({ type: String, required: false, default: "", maxlength: 32 })
	extension: string

	@DatabaseProp({ type: Number, required: true })
	size: number

	@DatabaseProp({ type: String, required: false, index: true })
	sha256?: string

	@DatabaseProp({ type: String, required: false })
	etag?: string

	@DatabaseProp({
		type: String,
		required: true,
		enum: ENUM_STORAGE_FILE_STATUS,
		default: ENUM_STORAGE_FILE_STATUS.PENDING,
		index: true
	})
	status: ENUM_STORAGE_FILE_STATUS

	@DatabaseProp({
		type: String,
		required: true,
		enum: ENUM_STORAGE_UPLOAD_MODE
	})
	uploadMode: ENUM_STORAGE_UPLOAD_MODE

	@DatabaseProp({ type: String, required: false, sparse: true })
	uploadId?: string

	@DatabaseProp({ type: Number, required: false })
	partSize?: number

	@DatabaseProp({ type: Number, required: false })
	totalParts?: number

	@DatabaseProp({ type: Date, required: false, index: true })
	expiresAt?: Date
}

export const StorageFileSchema = DatabaseSchema(StorageFileEntity)
export type StorageFileDoc = IDatabaseDocument<StorageFileEntity>
