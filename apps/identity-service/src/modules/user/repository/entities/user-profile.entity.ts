import {
	DatabaseEntity,
	DatabaseEntityBase,
	DatabaseProp,
	DatabaseSchema,
	IDatabaseDocument
} from "@boilerplate/database"
import { ENUM_USER_STATUS } from "src/modules/user/enums/user.enum"

export const UserProfileTableName = "UserProfiles"

@DatabaseEntity({ collection: UserProfileTableName })
export class UserProfileEntity extends DatabaseEntityBase {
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
		default: "User"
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
		enum: ENUM_USER_STATUS,
		default: ENUM_USER_STATUS.ACTIVE,
		index: true
	})
	status: ENUM_USER_STATUS

	@DatabaseProp({ type: [String], default: [] })
	tags: string[]
}

export const UserProfileSchema = DatabaseSchema(UserProfileEntity)
export type UserProfileDoc = IDatabaseDocument<UserProfileEntity>
