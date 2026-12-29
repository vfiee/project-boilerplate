import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import {
	DatabaseRepositoryBase,
	InjectDatabaseModel
} from "@boilerplate/database"
import {
	StorageFileDoc,
	StorageFileEntity
} from "../entities/storage-file.entity"

@Injectable()
export class StorageFileRepository extends DatabaseRepositoryBase<
	StorageFileEntity,
	StorageFileDoc
> {
	constructor(
		@InjectDatabaseModel(StorageFileEntity.name)
		storageFileModel: Model<StorageFileEntity>
	) {
		super(storageFileModel)
	}
}
