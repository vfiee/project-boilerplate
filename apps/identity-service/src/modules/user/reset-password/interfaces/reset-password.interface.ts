import { ResetPasswordCreteResponseDto } from "src/modules/user/reset-password/dtos/response/reset-password.create.response.dto"
import { ResetPasswordDoc } from "src/modules/user/reset-password/repository/entities/reset-password.entity"

export interface IResetPasswordRequest {
	resetPassword: ResetPasswordDoc
	created: ResetPasswordCreteResponseDto
}
