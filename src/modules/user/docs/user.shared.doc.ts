import { applyDecorators } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocRequest,
	DocResponse
} from "src/common/doc/decorators/doc.decorator"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "src/common/doc/enums/doc.enum"
import { StoragePresignRequestDto } from "src/modules/storage/dtos/request/storage-presign.request.dto"
import { StoragePresignResponseDto } from "src/modules/storage/dtos/response/storage-presign.response.dto"
import { UserUpdateProfileRequestDto } from "src/modules/user/dtos/request/user.update-profile.dto"
import { UserProfileResponseDto } from "src/modules/user/dtos/response/user.profile.response.dto"

export function UserSharedProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取用户资料"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocResponse<UserProfileResponseDto>("user.profile", {
			dto: UserProfileResponseDto
		})
	)
}

export function UserSharedUpdateProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新用户资料"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateProfileRequestDto
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocResponse("user.updateProfile")
	)
}

export function UserSharedUploadPhotoProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取头像上传预签名URL"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse<StoragePresignResponseDto>("user.uploadPhotoProfile", {
			dto: StoragePresignResponseDto
		})
	)
}

export function UserSharedUpdatePhotoProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新头像资料"
		}),
		DocAuth({
			xApiKey: true,
			jwtAccessToken: true
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: StoragePresignRequestDto
		}),
		DocResponse("user.updatePhotoProfile")
	)
}
