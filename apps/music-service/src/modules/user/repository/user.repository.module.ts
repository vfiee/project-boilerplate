import { DATABASE_CONNECTION_NAME } from "@boilerplate/database"
import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { MusicUserEntity, MusicUserSchema } from "./entities/music-user.entity"
import { MusicUserRepository } from "./repositories/music-user.repository"

@Module({
	imports: [
		MongooseModule.forFeature(
			[
				{
					name: MusicUserEntity.name,
					schema: MusicUserSchema
				}
			],
			DATABASE_CONNECTION_NAME
		)
	],
	providers: [MusicUserRepository],
	exports: [MusicUserRepository]
})
export class MusicUserRepositoryModule {}
