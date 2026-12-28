import {
	DatabaseEntity,
	DatabaseProp,
	DatabaseSchema
} from "src/common/database/decorators/database.decorator"
import { IDatabaseDocument } from "src/common/database/interfaces/database.interface"

@DatabaseEntity({
	_id: false,
	timestamps: false
})
export class UserMobileNumberEntity {
	@DatabaseProp({
		required: false,
		type: String,
		trim: true,
		maxlength: 10
	})
	countryCode?: string

	@DatabaseProp({
		required: true,
		trim: true,
		type: String,
		maxlength: 20,
		minlength: 8
	})
	number: string
}

export const UserMobileNumberSchema = DatabaseSchema(UserMobileNumberEntity)
export type UserMobileNumberDoc = IDatabaseDocument<UserMobileNumberEntity>
