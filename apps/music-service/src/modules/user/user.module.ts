import { StorageModule } from "@boilerplate/storage"
import { Module } from "@nestjs/common"
import { MusicUserRepositoryModule } from "./repository/user.repository.module"
import { MusicUserService } from "./services/user.service"

@Module({
	imports: [MusicUserRepositoryModule, StorageModule],
	providers: [MusicUserService],
	exports: [MusicUserService, StorageModule]
})
export class MusicUserModule {}
