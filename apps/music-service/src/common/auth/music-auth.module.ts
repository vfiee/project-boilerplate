import { Global, Module } from "@nestjs/common"
import { MusicAuthGuard } from "./music-auth.guard"

@Global()
@Module({
	providers: [MusicAuthGuard],
	exports: [MusicAuthGuard]
})
export class MusicAuthModule {}
