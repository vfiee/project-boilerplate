import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { DatabaseRepositoryBase } from "@boilerplate/database"
import { InjectDatabaseModel } from "@boilerplate/database"
import {
	SessionDoc,
	SessionEntity
} from "src/modules/session/repository/entities/session.entity"

@Injectable()
export class SessionRepository extends DatabaseRepositoryBase<
	SessionEntity,
	SessionDoc
> {
	constructor(
		@InjectDatabaseModel(SessionEntity.name)
		sessionModel: Model<SessionEntity>
	) {
		super(sessionModel)
	}
}
