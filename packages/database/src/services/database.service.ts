import { Injectable } from "@nestjs/common"
import { ClientSession, Connection } from "mongoose"
import {
	DatabaseHelperQueryContain,
	InjectDatabaseConnection
} from "../decorators/database.decorator"
import { IDatabaseService } from "../interfaces/database.service.interface"

@Injectable()
export class DatabaseService implements IDatabaseService {
	constructor(
		@InjectDatabaseConnection()
		private readonly databaseConnection: Connection
	) {}

	async createTransaction(): Promise<ClientSession> {
		const session: ClientSession = await this.databaseConnection.startSession()
		session.startTransaction()

		return session
	}

	async commitTransaction(session: ClientSession): Promise<void> {
		try {
			await session.commitTransaction()
		} finally {
			await session.endSession()
		}
	}

	async abortTransaction(session: ClientSession): Promise<void> {
		try {
			await session.abortTransaction()
		} finally {
			await session.endSession()
		}
	}

	async withTransaction<T>(
		fn: (session: ClientSession) => Promise<T>
	): Promise<T> {
		const session = await this.createTransaction()
		try {
			const result = await fn(session)
			await session.commitTransaction()
			return result
		} catch (err) {
			await session.abortTransaction()
			throw err
		} finally {
			await session.endSession()
		}
	}

	filterEqual<T = string>(
		field: string,
		filterValue: T
	): Record<string, { $eq: T }> {
		return {
			[field]: {
				$eq: filterValue
			}
		}
	}

	filterNotEqual<T = string>(
		field: string,
		filterValue: T
	): Record<string, { $ne: T }> {
		return {
			[field]: {
				$ne: filterValue
			}
		}
	}

	filterContain(field: string, filterValue: string): Record<string, any> {
		return DatabaseHelperQueryContain(field, filterValue)
	}

	filterContainFullMatch(
		field: string,
		filterValue: string
	): Record<string, any> {
		return DatabaseHelperQueryContain(field, filterValue, {
			fullWord: true
		})
	}

	filterIn<T = string>(
		field: string,
		filterValue: T[]
	): Record<string, { $in: T[] }> {
		return {
			[field]: {
				$in: filterValue
			}
		}
	}

	filterNin<T = string>(
		field: string,
		filterValue: T[]
	): Record<
		string,
		{
			$nin: T[]
		}
	> {
		return {
			[field]: {
				$nin: filterValue
			}
		}
	}

	filterExists(
		field: string,
		exists = true
	): Record<string, { $exists: boolean }> {
		return {
			[field]: {
				$exists: exists
			}
		}
	}

	filterAnd(filters: Record<string, any>[]): Record<string, any> {
		return { $and: filters }
	}

	filterOr(filters: Record<string, any>[]): Record<string, any> {
		return { $or: filters }
	}

	filterDateBetween(
		fieldStart: string,
		fieldEnd: string,
		filterStartValue: Date,
		filterEndValue: Date
	): Record<string, any> {
		if (fieldStart === fieldEnd) {
			return {
				[fieldStart]: {
					$gte: filterStartValue,
					$lte: filterEndValue
				}
			}
		}

		return {
			[fieldStart]: {
				$gte: filterStartValue
			},
			[fieldEnd]: {
				$lte: filterEndValue
			}
		}
	}

	filterLte<T = string>(
		field: string,
		filterValue: T
	): Record<string, { $lte: T }> {
		return {
			[field]: {
				$lte: filterValue
			}
		}
	}

	filterGte<T = string>(
		field: string,
		filterValue: T
	): Record<string, { $gte: T }> {
		return {
			[field]: {
				$gte: filterValue
			}
		}
	}

	aggregateIncrement(
		field: string,
		incrementValue: number
	): Record<string, any> {
		return {
			$inc: {
				[field]: incrementValue
			}
		}
	}
}
