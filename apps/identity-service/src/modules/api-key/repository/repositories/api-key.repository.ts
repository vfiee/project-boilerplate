import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { DatabaseRepositoryBase } from "@boilerplate/database"
import { InjectDatabaseModel } from "@boilerplate/database"
import {
	ApiKeyDoc,
	ApiKeyEntity
} from "src/modules/api-key/repository/entities/api-key.entity"

@Injectable()
export class ApiKeyRepository extends DatabaseRepositoryBase<
	ApiKeyEntity,
	ApiKeyDoc
> {
	constructor(
		@InjectDatabaseModel(ApiKeyEntity.name)
		ApiKeyDoc: Model<ApiKeyEntity>
	) {
		super(ApiKeyDoc)
	}
}
