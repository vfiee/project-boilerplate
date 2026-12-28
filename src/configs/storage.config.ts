import { registerAs } from "@nestjs/config"
import { join } from "path"

export default registerAs(
	"storage",
	(): Record<string, any> => ({
		driver: process.env.STORAGE_DRIVER || "local",
		local: {
			rootDir: process.env.STORAGE_LOCAL_ROOT_DIR || join(process.cwd(), "uploads"),
			baseUrl: process.env.STORAGE_LOCAL_BASE_URL || "http://127.0.0.1:3000/assets"
		},
		s3: {
			region: process.env.STORAGE_S3_REGION || "us-east-1",
			bucket: process.env.STORAGE_S3_BUCKET || "",
			endpoint: process.env.STORAGE_S3_ENDPOINT || "",
			accessKeyId: process.env.STORAGE_S3_ACCESS_KEY || "",
			secretAccessKey: process.env.STORAGE_S3_SECRET_KEY || ""
		}
	})
)
