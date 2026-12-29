import {
	DatabaseEntity,
	DatabaseProp,
	DatabaseSchema
} from "@boilerplate/database"
import { IDatabaseDocument } from "@boilerplate/database"

@DatabaseEntity({
	_id: false,
	timestamps: false
})
export class UserVerificationEntity {
	@DatabaseProp({
		required: true,
		index: true,
		default: false
	})
	email: boolean

	@DatabaseProp({
		required: false
	})
	emailVerifiedDate?: Date

	@DatabaseProp({
		required: true,
		index: true,
		default: false
	})
	mobileNumber: boolean

	@DatabaseProp({
		required: false
	})
	mobileNumberVerifiedDate?: Date
}

export const UserVerificationSchema = DatabaseSchema(UserVerificationEntity)
export type UserVerificationDoc = IDatabaseDocument<UserVerificationEntity>
