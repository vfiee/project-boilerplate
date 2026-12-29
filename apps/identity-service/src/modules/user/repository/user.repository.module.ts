import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { DATABASE_CONNECTION_NAME } from "@boilerplate/database"
import {
	UserEntity,
	UserSchema
} from "src/modules/user/repository/entities/user.entity"
import {
	UserProfileEntity,
	UserProfileSchema
} from "src/modules/user/repository/entities/user-profile.entity"
import { UserRepository } from "src/modules/user/repository/repositories/user.repository"
import { UserProfileRepository } from "src/modules/user/repository/repositories/user-profile.repository"

@Module({
	providers: [UserRepository, UserProfileRepository],
	exports: [UserRepository, UserProfileRepository],
	controllers: [],
	imports: [
		MongooseModule.forFeature(
			[
				{
					name: UserEntity.name,
					schema: UserSchema
				},
				{
					name: UserProfileEntity.name,
					schema: UserProfileSchema
				}
			],
			DATABASE_CONNECTION_NAME
		)
	]
})
export class UserRepositoryModule {}
