import { Injectable } from "@nestjs/common"
import { compareSync, genSaltSync, hashSync } from "bcryptjs"
import { createHash } from "crypto"
import { IHelperHashService } from "src/common/helper/interfaces/helper.hash-service.interface"

@Injectable()
export class HelperHashService implements IHelperHashService {
	randomSalt(length: number): string {
		return genSaltSync(length)
	}

	bcrypt(passwordString: string, salt: string): string {
		return hashSync(passwordString, salt)
	}

	bcryptCompare(passwordString: string, passwordHashed: string): boolean {
		return compareSync(passwordString, passwordHashed)
	}

	sha256(value: string): string {
		return createHash("sha256").update(value, "utf8").digest("hex")
	}

	sha256Compare(hashOne: string, hashTwo: string): boolean {
		return hashOne === hashTwo
	}
}
