import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { DatabaseRepositoryBase } from "src/common/database/bases/database.repository"
import { InjectDatabaseModel } from "src/common/database/decorators/database.decorator"
import {
	ActivityDoc,
	ActivityEntity
} from "src/modules/activity/repository/entities/activity.entity"
import { RoleEntity } from "src/modules/role/repository/entities/role.entity"
import { UserEntity } from "src/modules/user/repository/entities/user.entity"

@Injectable()
export class ActivityRepository extends DatabaseRepositoryBase<
	ActivityEntity,
	ActivityDoc
> {
	constructor(
		@InjectDatabaseModel(ActivityEntity.name)
		private readonly activityModel: Model<ActivityEntity>
	) {
		super(activityModel, {
			path: "by",
			localField: "by",
			foreignField: "_id",
			model: UserEntity.name,
			justOne: true,
			populate: [
				{
					path: "roles",
					localField: "roles",
					foreignField: "_id",
					model: RoleEntity.name,
					justOne: false
				}
			]
		})
	}
}
