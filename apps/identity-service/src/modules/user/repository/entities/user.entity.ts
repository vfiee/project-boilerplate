import { DatabaseEntityBase } from "@boilerplate/database"
import {
	DatabaseEntity,
	DatabaseProp,
	DatabaseSchema
} from "@boilerplate/database"
import { IDatabaseDocument } from "@boilerplate/database"
import {
	StorageFileEntity,
	StorageFileSchema
} from "src/modules/user/repository/entities/storage-file.entity"
import { RoleEntity } from "src/modules/role/repository/entities/role.entity"
import {
	ENUM_USER_GENDER,
	ENUM_USER_REGISTER_SOURCE,
	ENUM_USER_SIGN_UP_FROM,
	ENUM_USER_STATUS
} from "src/modules/user/enums/user.enum"
import {
	UserMobileNumberEntity,
	UserMobileNumberSchema
} from "src/modules/user/repository/entities/user.mobile-number.entity"
import {
	UserVerificationEntity,
	UserVerificationSchema
} from "src/modules/user/repository/entities/user.verification.entity"

export const UserTableName = "Users"

@DatabaseEntity({ collection: UserTableName })
export class UserEntity extends DatabaseEntityBase {
	@DatabaseProp({
		required: true,
		index: true,
		trim: true,
		type: String,
		maxlength: 100
	})
	name: string

	@DatabaseProp({
		required: true,
		index: true,
		trim: true,
		type: String,
		maxlength: 50,
		minlength: 3,
		unique: true
	})
	username: string

	@DatabaseProp({
		required: false,
		schema: UserMobileNumberSchema
	})
	mobileNumber?: UserMobileNumberEntity

	@DatabaseProp({
		required: true,
		schema: UserVerificationSchema
	})
	verification: UserVerificationEntity

	@DatabaseProp({
		required: true,
		unique: true,
		index: true,
		trim: true,
		type: String,
		maxlength: 100
	})
	email: string

	@DatabaseProp({
		required: true,
		type: [String],
		ref: RoleEntity.name,
		index: true,
		default: []
	})
	roles: string[]

	@DatabaseProp({
		required: true,
		type: String,
		trim: true
	})
	password: string

	@DatabaseProp({
		required: true,
		type: Date
	})
	passwordExpired: Date

	@DatabaseProp({
		required: true,
		type: Date
	})
	passwordCreated: Date

	@DatabaseProp({
		required: true,
		default: 0,
		type: Number
	})
	passwordAttempt: number

	@DatabaseProp({
		required: true,
		type: Date,
		trim: true
	})
	signUpDate: Date

	@DatabaseProp({
		required: true,
		type: String,
		enum: ENUM_USER_SIGN_UP_FROM
	})
	signUpFrom: ENUM_USER_SIGN_UP_FROM

	@DatabaseProp({
		required: false,
		index: true,
		type: String,
		enum: ENUM_USER_REGISTER_SOURCE,
		default: ENUM_USER_REGISTER_SOURCE.UNKNOWN
	})
	registerSource?: ENUM_USER_REGISTER_SOURCE

	@DatabaseProp({
		required: true,
		type: String
	})
	salt: string

	@DatabaseProp({
		required: true,
		default: ENUM_USER_STATUS.ACTIVE,
		index: true,
		type: String,
		enum: ENUM_USER_STATUS
	})
	status: ENUM_USER_STATUS

	@DatabaseProp({
		required: false,
		schema: StorageFileSchema
	})
	photo?: StorageFileEntity

	@DatabaseProp({
		required: false,
		type: String,
		enum: ENUM_USER_GENDER
	})
	gender?: ENUM_USER_GENDER

	@DatabaseProp({
		required: false,
		type: String,
		trim: true,
		maxlength: 10
	})
	country?: string
}

export const UserSchema = DatabaseSchema(UserEntity)
export type UserDoc = IDatabaseDocument<UserEntity>
