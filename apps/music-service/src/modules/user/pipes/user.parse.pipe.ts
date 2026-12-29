import { Injectable, NotFoundException, PipeTransform } from "@nestjs/common"
import { MusicUserDoc } from "../repository/entities/music-user.entity"
import { MusicUserService } from "../services/user.service"

@Injectable()
export class MusicUserParsePipe implements PipeTransform {
	constructor(private readonly musicUserService: MusicUserService) {}

	async transform(userId: string): Promise<MusicUserDoc> {
		const user = await this.musicUserService.findOneByUserId(userId)
		if (!user) {
			throw new NotFoundException("user.error.notFound")
		}
		return user
	}
}
