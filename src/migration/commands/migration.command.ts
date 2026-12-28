import { Injectable } from "@nestjs/common"
import { Command } from "nestjs-command"
import { MigrationApiKeySeed } from "../seeds/migration.api-key.seed"
import { MigrationCountrySeed } from "../seeds/migration.country.seed"
import { MigrationRoleSeed } from "../seeds/migration.role.seed"
import { MigrationUserSeed } from "../seeds/migration.user.seed"

@Injectable()
export class MigrationCommand {
	constructor(
		private readonly migrationApiKeySeed: MigrationApiKeySeed,
		private readonly migrationCountrySeed: MigrationCountrySeed,
		private readonly migrationRoleSeed: MigrationRoleSeed,
		private readonly migrationUserSeed: MigrationUserSeed
	) {}

	@Command({
		command: "migrate:seed",
		describe: "运行所有迁移命令"
	})
	async migrateAll(): Promise<void> {
		try {
			// 按顺序执行迁移
			await this.migrationCountrySeed.seeds()
			await this.migrationRoleSeed.seeds()
			await this.migrationApiKeySeed.seeds()
			await this.migrationUserSeed.seeds()
		} catch (err: any) {
			throw new Error(`迁移失败: ${err.message}`)
		}
	}

	@Command({
		command: "remove:seed",
		describe: "移除所有迁移数据"
	})
	async rollbackAll(): Promise<void> {
		try {
			// 按相反顺序执行回滚
			await this.migrationUserSeed.remove()
			await this.migrationApiKeySeed.remove()
			await this.migrationRoleSeed.remove()
			await this.migrationCountrySeed.remove()
		} catch (err: any) {
			throw new Error(`移除失败: ${err.message}`)
		}
	}
}
