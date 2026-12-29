import { registerAs } from "@nestjs/config"

export default registerAs("database", () => ({
	url:
		process.env.DATABASE_URL ||
		"mongodb://127.0.0.1:27017/nestjs-boilerplate?replicaSet=rs0",
	debug: process.env.DATABASE_DEBUG === "true"
}))
