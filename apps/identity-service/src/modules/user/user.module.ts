import { StorageModule } from "@boilerplate/storage"
import { Module } from "@nestjs/common"
import { UserRepositoryModule } from "src/modules/user/repository/user.repository.module"
import { UserService } from "src/modules/user/services/user.service"

@Module({
	imports: [UserRepositoryModule, StorageModule],
	exports: [UserService, StorageModule],
	providers: [UserService],
	controllers: []
})
export class UserModule {}
