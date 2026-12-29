import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import {
	DatabaseRepositoryBase,
	InjectDatabaseModel
} from "@boilerplate/database"
import {
	NotificationLogDoc,
	NotificationLogEntity
} from "../entities/notification-log.entity"

@Injectable()
export class NotificationLogRepository extends DatabaseRepositoryBase<
	NotificationLogEntity,
	NotificationLogDoc
> {
	constructor(
		@InjectDatabaseModel(NotificationLogEntity.name)
		model: Model<NotificationLogEntity>
	) {
		super(model)
	}
}
