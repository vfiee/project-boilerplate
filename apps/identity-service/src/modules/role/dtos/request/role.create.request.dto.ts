import { faker } from "@faker-js/faker"
import {
	ApiProperty,
	IntersectionType,
	OmitType,
	PickType
} from "@nestjs/swagger"
import { z } from "zod"
import {
	RoleUpdateRequestDto,
	RoleUpdateRequestSchema
} from "src/modules/role/dtos/request/role.update.request.dto"

export const RoleCreateRequestSchema = RoleUpdateRequestSchema.extend({
	name: z.string().min(3).max(30)
})

export class RoleCreateRequestDto extends IntersectionType(
	OmitType(RoleUpdateRequestDto, ["description"] as const),
	PickType(RoleUpdateRequestDto, ["description"] as const)
) {
	static readonly schema = RoleCreateRequestSchema

	@ApiProperty({
		description: "Name of role",
		example: faker.person.jobTitle(),
		required: true
	})
	name: string
}
