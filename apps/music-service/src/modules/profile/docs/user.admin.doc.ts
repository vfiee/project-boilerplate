import {
	Doc,
	DocAuth,
	DocRequest,
	DocResponse,
	DocResponsePaging,
	ENUM_DOC_REQUEST_BODY_TYPE,
	zodToOpenApiSchema
} from "@boilerplate/core"
import { applyDecorators } from "@nestjs/common"
import { ApiBody } from "@nestjs/swagger"
import { MusicUserDocParamsId } from "../constants/user.doc.constant"
import {
	MusicUserAdminUpdateSchema,
	MusicUserAdminUpdateStatusSchema
} from "../dtos/request/user.request.dto"
import { MusicUserAdminResponseDto } from "../dtos/response/user.response.dto"

export function MusicUserAdminListDoc() {
	return applyDecorators(
		Doc({ summary: "获取音乐用户列表" }),
		DocAuth({ jwtAccessToken: true }),
		DocResponsePaging<MusicUserAdminResponseDto>("user.list", {
			dto: MusicUserAdminResponseDto
		})
	)
}

export function MusicUserAdminGetDoc() {
	return applyDecorators(
		Doc({ summary: "获取音乐用户详情" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({ params: MusicUserDocParamsId }),
		DocResponse<MusicUserAdminResponseDto>("user.get", {
			dto: MusicUserAdminResponseDto
		})
	)
}

export function MusicUserAdminUpdateDoc() {
	return applyDecorators(
		Doc({ summary: "管理员更新音乐用户档案" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({
			params: MusicUserDocParamsId,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		ApiBody({ schema: zodToOpenApiSchema(MusicUserAdminUpdateSchema) as any }),
		DocResponse<MusicUserAdminResponseDto>("user.update", {
			dto: MusicUserAdminResponseDto
		})
	)
}

export function MusicUserAdminUpdateStatusDoc() {
	return applyDecorators(
		Doc({ summary: "管理员更新音乐用户状态" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({
			params: MusicUserDocParamsId,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		ApiBody({
			schema: zodToOpenApiSchema(MusicUserAdminUpdateStatusSchema) as any
		}),
		DocResponse<MusicUserAdminResponseDto>("user.updateStatus", {
			dto: MusicUserAdminResponseDto
		})
	)
}

export function MusicUserAdminDeleteDoc() {
	return applyDecorators(
		Doc({ summary: "管理员软删除音乐用户档案" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({ params: MusicUserDocParamsId }),
		DocResponse("user.delete")
	)
}
