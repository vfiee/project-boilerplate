import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import { DATABASE_CONNECTION_NAME } from "@boilerplate/database"
import {
	SessionEntity,
	SessionSchema
} from "src/modules/session/repository/entities/session.entity"
import { SessionRepository } from "src/modules/session/repository/repositories/session.repository"

@Module({
	providers: [SessionRepository],
	exports: [SessionRepository],
	controllers: [],
	imports: [
		MongooseModule.forFeature(
			[
				{
					name: SessionEntity.name,
					schema: SessionSchema
				}
			],
			DATABASE_CONNECTION_NAME
		)
	]
})
export class SessionRepositoryModule {}
