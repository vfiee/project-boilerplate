import { storageConfig } from "@boilerplate/storage"
import AppConfig from "src/configs/app.config"
import AuthConfig from "src/configs/auth.config"
import DatabaseConfig from "src/configs/database.config"
import DebugConfig from "src/configs/debug.config"
import DocConfig from "src/configs/doc.config"
import HelperConfig from "src/configs/helper.config"
import HomeConfig from "src/configs/home.config"
import MessageConfig from "src/configs/message.config"
import MiddlewareConfig from "src/configs/middleware.config"
import RedisConfig from "src/configs/redis.config"
import ResetPasswordConfig from "src/configs/reset-password.config"
import SessionConfig from "src/configs/session.config"
import UserConfig from "src/configs/user.config"

export default [
	AppConfig,
	AuthConfig,
	DatabaseConfig,
	HelperConfig,
	UserConfig,
	MiddlewareConfig,
	DocConfig,
	MessageConfig,
	RedisConfig,
	DebugConfig,
	ResetPasswordConfig,
	HomeConfig,
	SessionConfig,
	storageConfig
]
