import { applyDecorators } from "@nestjs/common"
import { Doc, DocAuth, DocRequest, DocResponsePaging } from "@boilerplate/core"
import { RoleDocQueryType } from "src/modules/role/constants/role.doc.constant"
import { RoleShortResponseDto } from "src/modules/role/dtos/response/role.short.response.dto"

export function RoleSystemListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取所有角色"
		}),
		DocRequest({
			queries: RoleDocQueryType
		}),
		DocAuth({
			xApiKey: false
		}),
		DocResponsePaging<RoleShortResponseDto>("role.list", {
			dto: RoleShortResponseDto
		})
	)
}
