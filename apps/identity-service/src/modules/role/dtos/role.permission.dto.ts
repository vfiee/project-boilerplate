import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"
import {
	ENUM_POLICY_ACTION,
	ENUM_POLICY_SUBJECT
} from "src/modules/policy/enums/policy.enum"

export const RolePermissionSchema = z.object({
	subject: z.enum(ENUM_POLICY_SUBJECT),
	action: z.array(z.enum(ENUM_POLICY_ACTION)).min(1)
})

export class RolePermissionDto {
	static readonly schema = RolePermissionSchema

	@ApiProperty({
		required: true,
		description: "Permission subject",
		enum: ENUM_POLICY_SUBJECT
	})
	subject: ENUM_POLICY_SUBJECT

	@ApiProperty({
		required: true,
		description: "Permission action base on subject",
		isArray: true,
		default: [ENUM_POLICY_ACTION.MANAGE],
		enum: ENUM_POLICY_ACTION
	})
	action: ENUM_POLICY_ACTION[]
}
