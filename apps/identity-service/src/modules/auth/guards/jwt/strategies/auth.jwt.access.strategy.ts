import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PassportStrategy } from "@nestjs/passport"
import { passportJwtSecret } from "jwks-rsa"
import { ExtractJwt, Strategy } from "passport-jwt"
import { IAuthJwtAccessTokenPayload } from "src/modules/auth/interfaces/auth.interface"

@Injectable()
export class AuthJwtAccessStrategy extends PassportStrategy(
	Strategy,
	"jwtAccess"
) {
	constructor(private readonly configService: ConfigService) {
		const { prefix, audience, issuer, jwksUri, algorithm } =
			configService.get("auth.jwt")
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme(prefix),
			ignoreExpiration: false,
			audience,
			issuer,
			jsonWebTokenOptions: {
				ignoreNotBefore: true
			},
			secretOrKeyProvider: passportJwtSecret({
				cache: true,
				rateLimit: true,
				jwksRequestsPerMinute: 5,
				jwksUri
			}),
			algorithms: [algorithm]
		})
	}

	async validate(
		data: IAuthJwtAccessTokenPayload
	): Promise<IAuthJwtAccessTokenPayload> {
		return data
	}
}
