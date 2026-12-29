import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { DATABASE_CONNECTION_NAME } from "@boilerplate/database"
import {
	StorageFileEntity,
	StorageFileSchema
} from "./entities/storage-file.entity"
import { StorageFileRepository } from "./repositories/storage-file.repository"

@Module({
	providers: [StorageFileRepository],
	exports: [StorageFileRepository],
	imports: [
		MongooseModule.forFeature(
			[
				{
					name: StorageFileEntity.name,
					schema: StorageFileSchema
				}
			],
			DATABASE_CONNECTION_NAME
		)
	]
})
export class StorageRepositoryModule {}
