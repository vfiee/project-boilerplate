import { ApiProperty, getSchemaPath } from "@nestjs/swagger"
import { faker } from "@faker-js/faker"
import { z } from "zod"
import {
	RolePermissionDto,
	RolePermissionSchema
} from "src/modules/role/dtos/role.permission.dto"
import { ENUM_POLICY_ROLE_TYPE } from "src/modules/policy/enums/policy.enum"

export const RoleUpdateRequestSchema = z.object({
	description: z.string().max(500).optional(),
	type: z.enum(ENUM_POLICY_ROLE_TYPE),
	permissions: z.array(RolePermissionSchema)
})

export class RoleUpdateRequestDto {
	static readonly schema = RoleUpdateRequestSchema

	@ApiProperty({
		description: "Description of role",
		example: faker.lorem.sentence(),
		required: false,
		maxLength: 500
	})
	description?: string

	@ApiProperty({
		description: "Representative for role type",
		example: ENUM_POLICY_ROLE_TYPE.ADMIN,
		required: true,
		enum: ENUM_POLICY_ROLE_TYPE
	})
	type: ENUM_POLICY_ROLE_TYPE

	@ApiProperty({
		required: true,
		description: "Permission list of role",
		isArray: true,
		type: RolePermissionDto,
		oneOf: [{ $ref: getSchemaPath(RolePermissionDto) }]
	})
	permissions: RolePermissionDto[]
}
