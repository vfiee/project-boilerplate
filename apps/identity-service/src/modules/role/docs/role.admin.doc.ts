import { applyDecorators, HttpStatus } from "@nestjs/common"
import { DatabaseIdResponseDto } from "src/common/database/dtos/response/database.id.response.dto"
import {
	Doc,
	DocAuth,
	DocRequest,
	DocResponse,
	DocResponsePaging
} from "src/common/doc/decorators/doc.decorator"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "src/common/doc/enums/doc.enum"
import {
	RoleDocParamsId,
	RoleDocQueriesIdMany,
	RoleDocQueryIsActive,
	RoleDocQueryType
} from "src/modules/role/constants/role.doc.constant"
import { RoleCreateRequestDto } from "src/modules/role/dtos/request/role.create.request.dto"
import { RoleUpdateRequestDto } from "src/modules/role/dtos/request/role.update.request.dto"
import { RoleGetResponseDto } from "src/modules/role/dtos/response/role.get.response.dto"
import { RoleListResponseDto } from "src/modules/role/dtos/response/role.list.response.dto"

export function RoleAdminListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取所有角色"
		}),
		DocRequest({
			queries: [...RoleDocQueryIsActive, ...RoleDocQueryType]
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponsePaging<RoleListResponseDto>("role.list", {
			dto: RoleListResponseDto
		})
	)
}

export function RoleAdminGetDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取角色详情"
		}),
		DocRequest({
			params: RoleDocParamsId
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse<RoleGetResponseDto>("role.get", {
			dto: RoleGetResponseDto
		})
	)
}

export function RoleAdminCreateDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "创建角色"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: RoleCreateRequestDto
		}),
		DocResponse<DatabaseIdResponseDto>("role.create", {
			httpStatus: HttpStatus.CREATED,
			dto: DatabaseIdResponseDto
		})
	)
}

export function RoleAdminActiveDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "激活角色"
		}),
		DocRequest({
			params: RoleDocParamsId
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("role.active")
	)
}

export function RoleAdminInactiveDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "禁用角色"
		}),
		DocRequest({
			params: RoleDocParamsId
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("role.inactive")
	)
}

export function RoleAdminUpdateDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新角色数据"
		}),
		DocRequest({
			params: RoleDocParamsId,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: RoleUpdateRequestDto
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse<DatabaseIdResponseDto>("role.update", {
			dto: DatabaseIdResponseDto
		})
	)
}

export function RoleAdminDeleteDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "删除角色数据"
		}),
		DocRequest({
			params: RoleDocParamsId
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("role.delete")
	)
}

export function RoleAdminBatchDeleteDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "批量删除角色"
		}),
		DocRequest({
			queries: RoleDocQueriesIdMany
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("role.batchDelete")
	)
}
