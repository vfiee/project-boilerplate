import { Type } from "@nestjs/common"
import {
	InjectConnection,
	InjectModel,
	Prop,
	PropOptions,
	Schema,
	SchemaFactory,
	SchemaOptions
} from "@nestjs/mongoose"
import { SchemaType as MongooseSchema } from "mongoose"
import { DATABASE_CONNECTION_NAME } from "../constants/database.constant"
import { IDatabaseQueryContainOptions } from "../interfaces/database.interface"
import { escapeRegex } from "../utils/database.utils"

export function InjectDatabaseConnection(
	connectionName?: string
): ParameterDecorator {
	return InjectConnection(connectionName ?? DATABASE_CONNECTION_NAME)
}

export function InjectDatabaseModel(
	entity: any,
	connectionName?: string
): ParameterDecorator {
	return InjectModel(entity, connectionName ?? DATABASE_CONNECTION_NAME)
}

export function DatabaseEntity(options?: SchemaOptions): ClassDecorator {
	return Schema({
		...options,
		timestamps:
			options?.timestamps !== undefined
				? options.timestamps
				: {
						createdAt: "createdAt",
						updatedAt: "updatedAt"
					}
	})
}

export function DatabaseProp(options?: PropOptions): PropertyDecorator {
	return Prop(options)
}

export function DatabaseSchema<T = any, N = MongooseSchema<T>>(
	entity: Type<T>
): N {
	return SchemaFactory.createForClass<T>(entity) as N
}

export function DatabaseHelperQueryContain(
	field: string,
	value: string,
	options?: IDatabaseQueryContainOptions
) {
	const safe = escapeRegex(value)
	if (options?.fullWord) {
		return {
			[field]: {
				$regex: new RegExp(`\\b${safe}\\b`),
				$options: "i"
			}
		}
	}

	return {
		[field]: {
			$regex: new RegExp(safe),
			$options: "i"
		}
	}
}
