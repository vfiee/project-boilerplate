import { DynamicModule, Global, Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { JwtModule, JwtModuleOptions } from "@nestjs/jwt"
import { PassportModule } from "@nestjs/passport"
import { Algorithm } from "jsonwebtoken"
import { AuthJwtAccessStrategy } from "src/modules/auth/guards/jwt/strategies/auth.jwt.access.strategy"
import { AuthJwtRefreshStrategy } from "src/modules/auth/guards/jwt/strategies/auth.jwt.refresh.strategy"
import { AuthService } from "src/modules/auth/services/auth.service"

@Global()
@Module({
	providers: [AuthService],
	exports: [AuthService, PassportModule],
	controllers: [],
	imports: [
		PassportModule.register({ defaultStrategy: "jwtAccess" }),
		JwtModule.registerAsync({
			inject: [ConfigService],
			imports: [ConfigModule],
			useFactory: (configService: ConfigService): JwtModuleOptions => ({
				signOptions: {
					audience: configService.get<string>("auth.jwt.audience"),
					issuer: configService.get<string>("auth.jwt.issuer"),
					algorithm: configService.get<Algorithm>("auth.jwt.algorithm")
				}
			})
		})
	]
})
export class AuthModule {
	static forRoot(): DynamicModule {
		return {
			module: AuthModule,
			providers: [AuthJwtAccessStrategy, AuthJwtRefreshStrategy],
			exports: [PassportModule],
			controllers: [],
			imports: [PassportModule.register({ defaultStrategy: "jwtAccess" })]
		}
	}
}
