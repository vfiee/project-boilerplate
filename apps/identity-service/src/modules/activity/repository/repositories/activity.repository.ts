import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { DatabaseRepositoryBase } from "@boilerplate/database"
import { InjectDatabaseModel } from "@boilerplate/database"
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
		activityModel: Model<ActivityEntity>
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
