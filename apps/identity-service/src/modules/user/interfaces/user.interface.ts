import {
	RoleDoc,
	RoleEntity
} from "src/modules/role/repository/entities/role.entity"
import {
	UserDoc,
	UserEntity
} from "src/modules/user/repository/entities/user.entity"
import {
	UserMobileNumberDoc,
	UserMobileNumberEntity
} from "src/modules/user/repository/entities/user.mobile-number.entity"

export type IUserMobileNumberEntity = UserMobileNumberEntity

export type IUserMobileNumberDoc = UserMobileNumberDoc

export interface IUserEntity extends Omit<
	UserEntity,
	"roles" | "mobileNumber"
> {
	roles: RoleEntity[]
	mobileNumber?: IUserMobileNumberEntity
}

export interface IUserDoc extends Omit<UserDoc, "roles" | "mobileNumber"> {
	roles: RoleDoc[]
	mobileNumber?: IUserMobileNumberDoc
}
