import { registerAs } from "@nestjs/config"

export default registerAs("database", (): Record<string, any> => ({
	url: process.env.DATABASE_URL || "",
	debug: process.env.DATABASE_DEBUG === "true",
	timeoutOptions: {
		serverSelectionTimeoutMS: 5000
	}
}))
