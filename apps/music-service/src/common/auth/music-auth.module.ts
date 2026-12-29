import { Global, Module } from "@nestjs/common"
import { APP_GUARD } from "@nestjs/core"
import { MusicAuthGuard } from "./music-auth.guard"

/**
 * Global default-deny auth guard: every endpoint requires login unless
 * explicitly decorated with @Public() or @OptionalAuth().
 */
@Global()
@Module({
	providers: [
		MusicAuthGuard,
		{
			provide: APP_GUARD,
			useClass: MusicAuthGuard
		}
	],
	exports: [MusicAuthGuard]
})
export class MusicAuthModule {}
