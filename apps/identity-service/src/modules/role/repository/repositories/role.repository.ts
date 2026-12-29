import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { DatabaseRepositoryBase } from "@boilerplate/database"
import { InjectDatabaseModel } from "@boilerplate/database"
import {
	RoleDoc,
	RoleEntity
} from "src/modules/role/repository/entities/role.entity"

@Injectable()
export class RoleRepository extends DatabaseRepositoryBase<
	RoleEntity,
	RoleDoc
> {
	constructor(
		@InjectDatabaseModel(RoleEntity.name)
		roleModel: Model<RoleEntity>
	) {
		super(roleModel)
	}
}
