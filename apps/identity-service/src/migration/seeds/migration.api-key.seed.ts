import { Injectable } from "@nestjs/common"
import { Command } from "nestjs-command"
import { ENUM_API_KEY_TYPE } from "src/modules/api-key/enums/api-key.enum"
import { ApiKeyService } from "src/modules/api-key/services/api-key.service"

@Injectable()
export class MigrationApiKeySeed {
	constructor(private readonly apiKeyService: ApiKeyService) {}

	@Command({
		command: "seed:apikey",
		describe: "seeds apikeys"
	})
	async seeds(): Promise<void> {
		try {
			const apiKeyDefaultKey = "eZOUiVq0Xpe8Qez98gCW"
			const apiKeyDefaultSecret = "Gte18fCFng80m49qASHt3e1aUGXxvv"
			await this.apiKeyService.createRaw({
				name: "Api Key Default Migration",
				type: ENUM_API_KEY_TYPE.DEFAULT,
				key: apiKeyDefaultKey,
				secret: apiKeyDefaultSecret
			})

			const apiKeyPrivateKey = "QxQNl74h5oxAO2VfdxOz"
			const apiKeyPrivateSecret = "61j1leBEsGtoeUk5M16IQ53CTQ4uan"
			await this.apiKeyService.createRaw({
				name: "Api Key System Migration",
				type: ENUM_API_KEY_TYPE.SYSTEM,
				key: apiKeyPrivateKey,
				secret: apiKeyPrivateSecret
			})
		} catch (err: any) {
			throw new Error(err.message)
		}

		return
	}

	@Command({
		command: "remove:apikey",
		describe: "remove apikeys"
	})
	async remove(): Promise<void> {
		try {
			await this.apiKeyService.deleteMany()
		} catch (err: any) {
			throw new Error(err.message)
		}

		return
	}
}
