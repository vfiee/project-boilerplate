import { OmitType, PartialType } from "@nestjs/swagger"
import { UserCreateRequestDto } from "src/modules/user/dtos/request/user.create.request.dto"

export class UserUpdateRequestDto extends PartialType(
	OmitType(UserCreateRequestDto, ["email"] as const)
) {}
