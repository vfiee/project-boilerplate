import { Injectable } from "@nestjs/common"
import { Model, PopulateOptions } from "mongoose"
import { DatabaseRepositoryBase } from "src/common/database/bases/database.repository"
import { InjectDatabaseModel } from "src/common/database/decorators/database.decorator"
import { RoleEntity } from "src/modules/role/repository/entities/role.entity"
import {
	UserDoc,
	UserEntity
} from "src/modules/user/repository/entities/user.entity"

@Injectable()
export class UserRepository extends DatabaseRepositoryBase<
	UserEntity,
	UserDoc
> {
	readonly _joinActive: PopulateOptions[] = [
		{
			path: "roles",
			localField: "roles",
			foreignField: "_id",
			model: RoleEntity.name,
			justOne: false,
			match: {
				isActive: true
			}
		}
	]

	constructor(
		@InjectDatabaseModel(UserEntity.name)
		private readonly userModel: Model<UserEntity>
	) {
		super(userModel, [
			{
				path: "roles",
				localField: "roles",
				foreignField: "_id",
				model: RoleEntity.name,
				justOne: false
			}
		])
	}

	async existsByRoleId(roleId: string): Promise<boolean> {
		const count = await this.userModel.countDocuments({
			roles: roleId,
			deleted: false
		})
		return count > 0
	}
}
