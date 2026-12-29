import { Injectable, UnauthorizedException } from "@nestjs/common"
import { AuthGuard } from "@nestjs/passport"
import { z } from "zod"
import { ENUM_AUTH_STATUS_CODE_ERROR } from "src/modules/auth/enums/auth.status-code.enum"
import { IAuthJwtAccessTokenPayload } from "src/modules/auth/interfaces/auth.interface"

@Injectable()
export class AuthJwtAccessGuard extends AuthGuard("jwtAccess") {
	handleRequest<T = IAuthJwtAccessTokenPayload>(
		err: Error,
		user: T,
		info: Error
	): T {
		if (err || !user) {
			throw new UnauthorizedException({
				statusCode: ENUM_AUTH_STATUS_CODE_ERROR.JWT_ACCESS_TOKEN,
				message: "auth.error.accessTokenUnauthorized",
				_error: err ? err.message : info.message
			})
		}

		const { sub } = user as IAuthJwtAccessTokenPayload
		if (!sub) {
			throw new UnauthorizedException({
				statusCode: ENUM_AUTH_STATUS_CODE_ERROR.JWT_ACCESS_TOKEN,
				message: "auth.error.accessTokenUnauthorized"
			})
		} else if (!z.string().uuid().safeParse(sub).success) {
			throw new UnauthorizedException({
				statusCode: ENUM_AUTH_STATUS_CODE_ERROR.JWT_ACCESS_TOKEN,
				message: "auth.error.accessTokenUnauthorized"
			})
		}

		return user
	}
}
