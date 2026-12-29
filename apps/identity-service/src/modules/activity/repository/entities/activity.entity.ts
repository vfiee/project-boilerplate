import { DatabaseEntityBase } from "@boilerplate/database"
import {
	DatabaseEntity,
	DatabaseProp,
	DatabaseSchema
} from "@boilerplate/database"
import { IDatabaseDocument } from "@boilerplate/database"
import { UserEntity } from "src/modules/user/repository/entities/user.entity"

export const ActivityTableName = "Activities"

@DatabaseEntity({ collection: ActivityTableName })
export class ActivityEntity extends DatabaseEntityBase {
	@DatabaseProp({
		required: true,
		index: true,
		trim: true,
		type: String,
		ref: UserEntity.name
	})
	user: string

	@DatabaseProp({
		required: true,
		type: String
	})
	description: string

	@DatabaseProp({
		required: true,
		trim: true,
		type: String,
		ref: UserEntity.name
	})
	by: string
}

export const ActivitySchema = DatabaseSchema(ActivityEntity)
export type ActivityDoc = IDatabaseDocument<ActivityEntity>
