import { DatabaseEntityBase } from "@boilerplate/database"
import {
	DatabaseEntity,
	DatabaseProp,
	DatabaseSchema
} from "@boilerplate/database"
import { IDatabaseDocument } from "@boilerplate/database"
import { ENUM_POLICY_ROLE_TYPE } from "src/modules/policy/enums/policy.enum"
import {
	RolePermissionEntity,
	RolePermissionSchema
} from "src/modules/role/repository/entities/role.permission.entity"

export const RoleTableName = "Roles"

@DatabaseEntity({ collection: RoleTableName })
export class RoleEntity extends DatabaseEntityBase {
	@DatabaseProp({
		required: true,
		index: true,
		unique: true,
		trim: true,
		maxlength: 30,
		type: String
	})
	name: string

	@DatabaseProp({
		required: false,
		trim: true,
		type: String,
		maxlength: 500
	})
	description?: string

	@DatabaseProp({
		required: true,
		default: true,
		index: true,
		type: Boolean
	})
	isActive: boolean

	@DatabaseProp({
		required: true,
		enum: ENUM_POLICY_ROLE_TYPE,
		index: true,
		type: String
	})
	type: ENUM_POLICY_ROLE_TYPE

	@DatabaseProp([RolePermissionSchema])
	permissions: RolePermissionEntity[]
}

export const RoleSchema = DatabaseSchema(RoleEntity)
export type RoleDoc = IDatabaseDocument<RoleEntity>
