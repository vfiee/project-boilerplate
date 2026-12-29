import {
	Doc,
	DocAuth,
	DocRequest,
	DocResponse,
	ENUM_DOC_REQUEST_BODY_TYPE,
	zodToOpenApiSchema
} from "@boilerplate/core"
import { StoragePresignResponseDto } from "@boilerplate/storage"
import { applyDecorators } from "@nestjs/common"
import { ApiBody } from "@nestjs/swagger"
import { MusicUserDocParamsId } from "../constants/user.doc.constant"
import {
	MusicUserAvatarPresignSchema,
	MusicUserUpdatePreferencesSchema,
	MusicUserUpdateProfileSchema
} from "../dtos/request/user.request.dto"
import {
	MusicUserMeResponseDto,
	MusicUserPublicProfileResponseDto,
	MusicUserStatsResponseDto
} from "../dtos/response/user.response.dto"

export function MusicUserAppPublicProfileDoc() {
	return applyDecorators(
		Doc({ summary: "获取用户公开主页（免登录）" }),
		DocRequest({ params: MusicUserDocParamsId }),
		DocResponse<MusicUserPublicProfileResponseDto>("user.profile", {
			dto: MusicUserPublicProfileResponseDto
		})
	)
}

export function MusicUserAppMeDoc() {
	return applyDecorators(
		Doc({ summary: "获取当前登录用户音乐档案" }),
		DocAuth({ jwtAccessToken: true }),
		DocResponse<MusicUserMeResponseDto>("user.me", {
			dto: MusicUserMeResponseDto
		})
	)
}

export function MusicUserAppUpdateMeDoc() {
	return applyDecorators(
		Doc({ summary: "更新当前用户资料" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		ApiBody({
			schema: zodToOpenApiSchema(MusicUserUpdateProfileSchema) as any
		}),
		DocResponse<MusicUserMeResponseDto>("user.update", {
			dto: MusicUserMeResponseDto
		})
	)
}

export function MusicUserAppAvatarPresignDoc() {
	return applyDecorators(
		Doc({ summary: "获取头像上传预签名地址" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		ApiBody({
			schema: zodToOpenApiSchema(MusicUserAvatarPresignSchema) as any
		}),
		DocResponse<StoragePresignResponseDto>("user.avatarPresign", {
			dto: StoragePresignResponseDto
		})
	)
}

export function MusicUserAppUpdatePreferencesDoc() {
	return applyDecorators(
		Doc({ summary: "更新当前用户音乐偏好" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		ApiBody({
			schema: zodToOpenApiSchema(MusicUserUpdatePreferencesSchema) as any
		}),
		DocResponse<MusicUserMeResponseDto>("user.updatePreferences", {
			dto: MusicUserMeResponseDto
		})
	)
}

export function MusicUserAppStatsDoc() {
	return applyDecorators(
		Doc({ summary: "获取当前用户统计" }),
		DocAuth({ jwtAccessToken: true }),
		DocResponse<MusicUserStatsResponseDto>("user.stats", {
			dto: MusicUserStatsResponseDto
		})
	)
}
