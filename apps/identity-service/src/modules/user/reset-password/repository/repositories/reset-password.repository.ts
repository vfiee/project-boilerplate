import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { DatabaseRepositoryBase } from "@boilerplate/database"
import { InjectDatabaseModel } from "@boilerplate/database"
import {
	ResetPasswordDoc,
	ResetPasswordEntity
} from "src/modules/user/reset-password/repository/entities/reset-password.entity"

@Injectable()
export class ResetPasswordRepository extends DatabaseRepositoryBase<
	ResetPasswordEntity,
	ResetPasswordDoc
> {
	constructor(
		@InjectDatabaseModel(ResetPasswordEntity.name)
		resetPasswordModel: Model<ResetPasswordEntity>
	) {
		super(resetPasswordModel)
	}
}
