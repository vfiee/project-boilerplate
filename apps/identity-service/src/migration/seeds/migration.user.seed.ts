import { Injectable } from "@nestjs/common"
import { Command } from "nestjs-command"
import { MessageService } from "src/common/message/services/message.service"
import { ActivityService } from "src/modules/activity/services/activity.service"
import { AuthService } from "src/modules/auth/services/auth.service"
import { RoleDoc } from "src/modules/role/repository/entities/role.entity"
import { RoleService } from "src/modules/role/services/role.service"
import { SessionService } from "src/modules/session/services/session.service"
import {
	ENUM_USER_GENDER,
	ENUM_USER_SIGN_UP_FROM
} from "src/modules/user/enums/user.enum"
import { UserService } from "src/modules/user/services/user.service"

@Injectable()
export class MigrationUserSeed {
	constructor(
		private readonly authService: AuthService,
		private readonly userService: UserService,
		private readonly roleService: RoleService,
		private readonly activityService: ActivityService,
		private readonly messageService: MessageService,
		private readonly sessionService: SessionService
	) {}

	@Command({
		command: "seed:user",
		describe: "seed users"
	})
	async seeds(): Promise<void> {
		const password = "svUMy0dL6rMb"
		const passwordHash = this.authService.createPassword(password)
		const superAdminRole: RoleDoc =
			await this.roleService.findOneByName("superadmin")
		const adminRole: RoleDoc = await this.roleService.findOneByName("admin")

		const individualRole: RoleDoc =
			await this.roleService.findOneByName("individual")
		const premiumRole: RoleDoc = await this.roleService.findOneByName("premium")
		const businessRole: RoleDoc =
			await this.roleService.findOneByName("business")

		try {
			const users = await Promise.all([
				this.userService.create(
					{
						roles: [superAdminRole._id],
						name: "superadmin",
						email: "superadmin@mail.com",
						country: "CN",
						gender: ENUM_USER_GENDER.MALE
					},
					passwordHash,
					ENUM_USER_SIGN_UP_FROM.SEED
				),
				this.userService.create(
					{
						roles: [adminRole._id],
						name: "admin",
						email: "admin@mail.com",
						country: "CN",
						gender: ENUM_USER_GENDER.MALE
					},
					passwordHash,
					ENUM_USER_SIGN_UP_FROM.SEED
				),
				this.userService.create(
					{
						roles: [individualRole._id],
						name: "individual",
						email: "individual@mail.com",
						country: "CN",
						gender: ENUM_USER_GENDER.MALE
					},
					passwordHash,
					ENUM_USER_SIGN_UP_FROM.SEED
				),
				this.userService.create(
					{
						roles: [premiumRole._id],
						name: "premium",
						email: "premium@mail.com",
						country: "CN",
						gender: ENUM_USER_GENDER.MALE
					},
					passwordHash,
					ENUM_USER_SIGN_UP_FROM.SEED
				),
				this.userService.create(
					{
						roles: [businessRole._id],
						name: "business",
						email: "business@mail.com",
						country: "CN",
						gender: ENUM_USER_GENDER.MALE
					},
					passwordHash,
					ENUM_USER_SIGN_UP_FROM.SEED
				),
				this.userService.create(
					{
						roles: [adminRole._id, individualRole._id],
						name: "multirole",
						email: "multirole@mail.com",
						country: "CN",
						gender: ENUM_USER_GENDER.MALE
					},
					passwordHash,
					ENUM_USER_SIGN_UP_FROM.SEED
				)
			])

			for (const user of users) {
				await Promise.all([
					this.userService.updateVerificationEmail(user),
					this.activityService.createByAdmin(user, {
						by: user._id,
						description: this.messageService.setMessage(
							"activity.user.createByAdmin"
						)
					})
				])
			}
		} catch (err: any) {
			throw new Error(err)
		}

		return
	}

	@Command({
		command: "remove:user",
		describe: "remove users"
	})
	async remove(): Promise<void> {
		try {
			await this.activityService.deleteMany()
			await this.sessionService.resetLoginSession()
			await this.sessionService.deleteMany()
			await this.userService.deleteMany()
		} catch (err: any) {
			throw new Error(err)
		}

		return
	}
}
