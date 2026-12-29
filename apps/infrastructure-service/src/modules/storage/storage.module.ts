import { StorageModule } from "@boilerplate/storage"
import { Module } from "@nestjs/common"
import { StorageAppController } from "./controllers/storage.app.controller"
import { StorageRepositoryModule } from "./repository/storage.repository.module"
import { StorageFileService } from "./services/storage-file.service"

@Module({
	imports: [StorageModule, StorageRepositoryModule],
	controllers: [StorageAppController],
	providers: [StorageFileService],
	exports: [StorageFileService]
})
export class InfrastructureStorageModule {}
