import {
	DatabaseRepositoryBase,
	InjectDatabaseModel
} from "@boilerplate/database"
import { Injectable } from "@nestjs/common"
import { Model } from "mongoose"
import { MusicUserDoc, MusicUserEntity } from "../entities/music-user.entity"

@Injectable()
export class MusicUserRepository extends DatabaseRepositoryBase<
	MusicUserEntity,
	MusicUserDoc
> {
	constructor(
		@InjectDatabaseModel(MusicUserEntity.name)
		musicUserModel: Model<MusicUserEntity>
	) {
		super(musicUserModel)
	}
}
