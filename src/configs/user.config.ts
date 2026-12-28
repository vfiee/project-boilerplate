import { registerAs } from "@nestjs/config"
import { resolve } from "node:path"
import { cwd } from "node:process"

export default registerAs("user", (): Record<string, any> => {
	return {
		usernamePrefix: "user",
		usernamePattern: /^[a-zA-Z0-9-_]+$/,
		uploadPath: resolve(cwd(), "uploads"),
		uploadAccessBaseUrl: "http://localhost:3000/assets"
	}
})
