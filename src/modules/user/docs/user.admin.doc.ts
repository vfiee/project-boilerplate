import { FileSingleDto } from "@app/common/file/dtos/file.single.dto"
import { StoragePresignRequestDto } from "@app/modules/storage/dtos/request/storage-presign.request.dto"
import { StoragePresignResponseDto } from "@app/modules/storage/dtos/response/storage-presign.response.dto"
import { UserCheckMobileNumberRequestDto } from "@app/modules/user/dtos/request/user.check-mobile-number.dto"
import {
	UserCheckEmailRequestDto,
	UserCheckUsernameRequestDto
} from "@app/modules/user/dtos/request/user.check.request.dto"
import { UserUpdateMobileNumberRequestDto } from "@app/modules/user/dtos/request/user.update-mobile-number.request.dto"
import { UserUpdateProfileRequestDto } from "@app/modules/user/dtos/request/user.update-profile.dto"
import {
	UserCheckResponseDto,
	UserCheckUsernameResponseDto
} from "@app/modules/user/dtos/response/user.check.response.dto"
import { HttpStatus, applyDecorators } from "@nestjs/common"
import { DatabaseIdResponseDto } from "src/common/database/dtos/response/database.id.response.dto"
import {
	Doc,
	DocAuth,
	DocGuard,
	DocRequest,
	DocResponse,
	DocResponsePaging
} from "src/common/doc/decorators/doc.decorator"
import { ENUM_DOC_REQUEST_BODY_TYPE } from "src/common/doc/enums/doc.enum"
import {
	UserDocParamsId,
	UserDocQueryCountry,
	UserDocQueryRoleType,
	UserDocQueryStatus
} from "src/modules/user/constants/user.doc.constant"
import { UserCreateRequestDto } from "src/modules/user/dtos/request/user.create.request.dto"
import { UserUpdateClaimUsernameRequestDto } from "src/modules/user/dtos/request/user.update-claim-username.dto"
import { UserUpdateStatusRequestDto } from "src/modules/user/dtos/request/user.update-status.request.dto"
import { UserUpdateRequestDto } from "src/modules/user/dtos/request/user.update.request.dto"
import { UserListResponseDto } from "src/modules/user/dtos/response/user.list.response.dto"
import { UserProfileResponseDto } from "src/modules/user/dtos/response/user.profile.response.dto"

export function UserAdminListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "用户列表"
		}),
		DocRequest({
			queries: [
				...UserDocQueryStatus,
				...UserDocQueryRoleType,
				...UserDocQueryCountry
			]
		}),
		DocAuth({ jwtAccessToken: true }),
		DocGuard({ role: true, policy: true }),
		DocResponsePaging<UserListResponseDto>("user.list", {
			dto: UserListResponseDto
		})
	)
}

export function UserAdminDetailDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取用户详情"
		}),
		DocRequest({
			params: UserDocParamsId
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse<UserProfileResponseDto>("user.detail", {
			dto: UserProfileResponseDto
		})
	)
}

export function UserAdminCreateDoc(): MethodDecorator {
	return applyDecorators(
		Doc({ summary: "新建用户" }),
		DocAuth({ jwtAccessToken: true }),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserCreateRequestDto
		}),
		DocResponse<DatabaseIdResponseDto>("user.create", {
			httpStatus: HttpStatus.CREATED,
			dto: DatabaseIdResponseDto
		})
	)
}

export function UserAdminUpdateStatusDoc(): MethodDecorator {
	return applyDecorators(
		Doc({ summary: "更新用户状态" }),
		DocRequest({
			params: UserDocParamsId,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateStatusRequestDto
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("user.updateStatus")
	)
}

export function UserAdminUpdateDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "编辑用户"
		}),
		DocRequest({
			params: UserDocParamsId,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateRequestDto
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("user.update")
	)
}

export function UserAdminProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取用户简介"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse<UserProfileResponseDto>("user.profile", {
			dto: UserProfileResponseDto
		})
	)
}

export function UserAdminDeleteDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "删除用户账号"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("user.delete")
	)
}

export function UserAdminUpdateUsernameDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新用户名"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateClaimUsernameRequestDto
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("user.updateClaimUsername")
	)
}

export function UserAdminUpdateMobileNumberDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新手机号码"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON,
			dto: UserUpdateMobileNumberRequestDto
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("user.updateMobileNumber")
	)
}

export function UserAdminUploadAvatarDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "上传头像"
		}),
		DocRequest({
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.FORM_DATA,
			dto: FileSingleDto
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse("user.uploadAvatar")
	)
}

export function UserAdminUpdateProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新用户简介"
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

export function UserAdminUploadPhotoProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "获取上传照片的预签名URL"
		}),
		DocAuth({
			jwtAccessToken: true
		}),
		DocResponse<StoragePresignResponseDto>("user.uploadPhotoProfile", {
			dto: StoragePresignResponseDto
		})
	)
}

export function UserAdminUpdatePhotoProfileDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "更新照片资料"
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

export function UserAdminCheckUsernameDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "检查用户名是否存在"
		}),
		DocRequest({
			dto: UserCheckUsernameRequestDto,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		DocAuth({
			xApiKey: true
		}),
		DocResponse<UserCheckUsernameResponseDto>("user.checkUsername", {
			dto: UserCheckUsernameResponseDto
		})
	)
}

export function UserAdminCheckEmailDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "检查邮箱是否存在"
		}),
		DocRequest({
			dto: UserCheckEmailRequestDto,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		DocAuth({
			xApiKey: true
		}),
		DocResponse<UserCheckResponseDto>("user.checkEmail", {
			dto: UserCheckResponseDto
		})
	)
}

export function UserAdminCheckMobileNumberDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "检查手机号码是否存在"
		}),
		DocRequest({
			dto: UserCheckMobileNumberRequestDto,
			bodyType: ENUM_DOC_REQUEST_BODY_TYPE.JSON
		}),
		DocAuth({
			xApiKey: true
		}),
		DocResponse<UserCheckResponseDto>("user.checkMobileNumber", {
			dto: UserCheckResponseDto
		})
	)
}
