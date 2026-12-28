import { ApiHideProperty, OmitType } from "@nestjs/swagger"
import { Exclude } from "class-transformer"
import { RoleListResponseDto } from "src/modules/role/dtos/response/role.list.response.dto"
import { ENUM_USER_STATUS } from "src/modules/user/enums/user.enum"
import { UserListResponseDto } from "src/modules/user/dtos/response/user.list.response.dto"
import { StorageFileResponseDto } from "src/modules/storage/dtos/response/storage-file.response.dto"

export class UserShortResponseDto extends OmitType(UserListResponseDto, [
	"roles",
	"status",
	"photo",
	"createdAt",
	"updatedAt"
]) {
	@ApiHideProperty()
	@Exclude()
	roles: RoleListResponseDto[]

	@ApiHideProperty()
	@Exclude()
	status: ENUM_USER_STATUS

	@ApiHideProperty()
	@Exclude()
	photo?: StorageFileResponseDto

	@ApiHideProperty()
	@Exclude()
	createdAt: Date

	@ApiHideProperty()
	@Exclude()
	updatedAt: Date
}
