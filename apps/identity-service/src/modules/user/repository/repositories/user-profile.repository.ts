import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import {
	DatabaseRepositoryBase,
	InjectDatabaseModel
} from "@boilerplate/database"
import {
	UserProfileDoc,
	UserProfileEntity
} from "src/modules/user/repository/entities/user-profile.entity"

@Injectable()
export class UserProfileRepository extends DatabaseRepositoryBase<
	UserProfileEntity,
	UserProfileDoc
> {
	constructor(
		@InjectDatabaseModel(UserProfileEntity.name)
		userProfileModel: Model<UserProfileEntity>
	) {
		super(userProfileModel)
	}
}
