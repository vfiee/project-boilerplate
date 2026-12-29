import {
	BulkWriteResult,
	DeleteResult,
	InsertManyResult,
	UpdateResult
} from "mongodb"
import {
	AnyBulkWriteOperation,
	Document,
	Model,
	PipelineStage,
	PopulateOptions,
	RootFilterQuery,
	UpdateQuery
} from "mongoose"
import { DEFAULT_QUERY_TIMEOUT_MS } from "../utils/database.utils"
import { DatabaseEntityBase } from "./database.entity"
import {
	IDatabaseAggregateOptions,
	IDatabaseBulkWriteOptions,
	IDatabaseCreateManyOptions,
	IDatabaseCreateOptions,
	IDatabaseCursorOptions,
	IDatabaseCursorResult,
	IDatabaseDeleteManyOptions,
	IDatabaseDeleteOptions,
	IDatabaseDocument,
	IDatabaseExistsOptions,
	IDatabaseFindAllAggregateOptions,
	IDatabaseFindAllOptions,
	IDatabaseFindOneOptions,
	IDatabaseGetTotalOptions,
	IDatabaseSaveOptions,
	IDatabaseSoftDeleteOptions,
	IDatabaseUpdateManyOptions,
	IDatabaseUpdateOptions,
	IDatabaseUpsertOptions
} from "../interfaces/database.interface"

export class DatabaseRepositoryBase<
	Entity extends DatabaseEntityBase,
	EntityDocument extends IDatabaseDocument<Entity>
> {
	protected readonly _repository: Model<Entity>
	readonly _join?: PopulateOptions | (string | PopulateOptions)[]

	constructor(
		repository: Model<Entity>,
		options?: PopulateOptions | (string | PopulateOptions)[]
	) {
		this._repository = repository
		this._join = options
	}

	// Find
	async findAll<T = EntityDocument>(
		find?: RootFilterQuery<Entity>,
		options?: IDatabaseFindAllOptions
	): Promise<T[]> {
		const repository = this._repository.find<T>({
			...find,
			...(!options?.withDeleted && {
				deleted: false
			})
		})

		if (options?.select) {
			repository.select(options.select)
		}

		if (options?.paging) {
			repository.limit(options.paging.limit).skip(options.paging.offset)
		}

		if (options?.order) {
			repository.sort(options.order)
		}

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		repository.maxTimeMS(options?.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS)

		return repository.exec()
	}

	async findOne<T = EntityDocument>(
		find: RootFilterQuery<Entity>,
		options?: IDatabaseFindOneOptions
	): Promise<T> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		const repository = this._repository.findOne<T>({
			...find,
			...(!options?.withDeleted && {
				deleted: false
			})
		})

		if (options?.select) {
			repository.select(options.select)
		}

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.order) {
			repository.sort(options.order)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		repository.maxTimeMS(options?.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS)

		return repository.exec()
	}

	async findOneById<T = EntityDocument>(
		_id: string,
		options?: IDatabaseFindOneOptions
	): Promise<T> {
		if (!_id || typeof _id !== "string") {
			throw new Error("ID must be a non-empty string")
		}

		const repository = this._repository.findOne<T>({
			_id,
			...(!options?.withDeleted && {
				deleted: false
			})
		})

		if (options?.select) {
			repository.select(options.select)
		}

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.order) {
			repository.sort(options.order)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		return repository.exec()
	}

	async findOneAndLock<T = EntityDocument>(
		find: RootFilterQuery<Entity>,
		options?: IDatabaseFindOneOptions
	): Promise<T> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		const repository = this._repository.findOneAndUpdate<T>(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			{
				$set: {
					updatedAt: new Date()
				}
			},
			{
				new: true,
				upsert: false,
				timestamps: true
			}
		)

		if (options?.select) {
			repository.select(options.select)
		}

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.order) {
			repository.sort(options.order)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		return repository.exec()
	}

	async findOneByIdAndLock<T = EntityDocument>(
		_id: string,
		options?: IDatabaseFindOneOptions
	): Promise<T> {
		if (!_id || typeof _id !== "string") {
			throw new Error("ID must be a non-empty string")
		}

		const repository = this._repository.findOneAndUpdate<T>(
			{
				_id,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			{
				$set: {
					updatedAt: new Date()
				}
			},
			{
				new: true,
				upsert: false,
				timestamps: true
			}
		)

		if (options?.select) {
			repository.select(options.select)
		}

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.order) {
			repository.sort(options.order)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		return repository.exec()
	}

	async getTotal(
		find?: RootFilterQuery<Entity>,
		options?: IDatabaseGetTotalOptions
	): Promise<number> {
		const repository = this._repository.countDocuments({
			...find,
			...(!options?.withDeleted && {
				deleted: false
			})
		})

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		repository.maxTimeMS(options?.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS)

		return repository
	}

	async exists(
		find: RootFilterQuery<Entity>,
		options?: IDatabaseExistsOptions
	): Promise<boolean> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		const repository = this._repository.exists({
			...find,
			...(!options?.withDeleted && {
				deleted: false
			})
		})

		if (options?.join) {
			repository.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options?.session) {
			repository.session(options.session)
		}

		if (options?.excludeId) {
			repository.where("_id").ne(options.excludeId)
		}

		const result = await repository
		return result ? true : false
	}

	async create<T extends Entity>(
		data: T,
		options?: IDatabaseCreateOptions
	): Promise<EntityDocument> {
		if (!data || typeof data !== "object" || Object.keys(data).length === 0) {
			throw new Error("Data must be a non-empty object")
		}

		const now = new Date()
		data.createdAt = now
		data.updatedAt = now
		data.createdBy = options?.actionBy

		const created = await this._repository.create([data], options)

		return created[0] as EntityDocument
	}

	// Action
	async update<T extends Entity>(
		find: RootFilterQuery<Entity>,
		data: T,
		options?: IDatabaseUpdateOptions
	): Promise<EntityDocument> {
		if (!data || typeof data !== "object" || Object.keys(data).length === 0) {
			throw new Error("Data must be a non-empty object")
		}

		const now = new Date()

		const finalData = {
			$set: {
				...data,
				updatedAt: now,
				updatedBy: options?.actionBy
			}
		}

		return this._repository.findOneAndUpdate(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			finalData,
			{
				...options,
				new: true
			}
		)
	}

	async updateRaw(
		find: RootFilterQuery<Entity>,
		data: UpdateQuery<Entity>,
		options?: IDatabaseUpdateOptions
	): Promise<EntityDocument> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}
		if (Array.isArray(data)) {
			// Validate data structure
			const hasInvalidOperation = data.some(
				operation =>
					!operation ||
					typeof operation !== "object" ||
					Object.keys(operation).length === 0
			)

			if (hasInvalidOperation) {
				throw new Error("Data contains invalid operations")
			}
		} else if (
			!data ||
			typeof data !== "object" ||
			Object.keys(data).length === 0
		) {
			throw new Error("Data must be a non-empty object")
		}

		const now = new Date()

		if (Array.isArray(data)) {
			const setIndexOf = data.findLastIndex(e => e["$set"])
			if (setIndexOf > -1) {
				data[setIndexOf]["$set"].updatedAt = now
				data[setIndexOf]["$set"].updatedBy = options?.actionBy
			} else {
				data.push({
					$set: {
						updatedAt: now,
						updatedBy: options?.actionBy
					}
				})
			}
		} else {
			// Handle single object update
			data["$set"] = {
				...data["$set"],
				updatedAt: now,
				updatedBy: options?.actionBy
			}
		}

		return this._repository.findOneAndUpdate(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			data,
			{
				...options,
				new: true
			}
		)
	}

	async upsert(
		find: RootFilterQuery<Entity>,
		data: UpdateQuery<Entity>,
		options?: IDatabaseUpsertOptions
	): Promise<EntityDocument> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		if (!data || typeof data !== "object" || Object.keys(data).length === 0) {
			throw new Error("Data must be a non-empty object")
		}

		const now = new Date()

		data["$set"] = {
			...data["$set"],
			updatedAt: now,
			updatedBy: options?.actionBy
		}

		// For new documents
		if (!data["$setOnInsert"]) {
			data["$setOnInsert"] = {
				createdAt: now,
				createdBy: options?.actionBy
			}
		} else {
			data["$setOnInsert"] = {
				...data["$setOnInsert"],
				createdAt: now,
				createdBy: options?.actionBy
			}
		}

		return this._repository.findOneAndUpdate(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			data,
			{
				...options,
				new: true,
				upsert: true,
				timestamps: true
			}
		)
	}

	async delete(
		find: RootFilterQuery<Entity>,
		options?: IDatabaseDeleteOptions
	): Promise<EntityDocument> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		return (await this._repository.findOneAndDelete(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			{
				...options,
				new: false
			}
		)) as unknown as EntityDocument
	}

	async save(
		repository: EntityDocument,
		options?: IDatabaseSaveOptions
	): Promise<EntityDocument> {
		if (!repository || !(repository instanceof Document)) {
			throw new Error("Repository must be a valid document")
		}

		if (repository.isNew) {
			const now = new Date()
			repository.createdAt = now
			repository.updatedAt = now
			repository.createdBy = options?.actionBy
		} else {
			repository.updatedAt = new Date()
			repository.updatedBy = options?.actionBy
		}

		return repository.save(options)
	}

	async join<T>(
		repository: EntityDocument,
		joins: PopulateOptions | (string | PopulateOptions)[]
	): Promise<T> {
		if (!repository || !(repository instanceof Document)) {
			throw new Error("Repository must be a valid document")
		}

		if (!joins || (Array.isArray(joins) && joins.length === 0)) {
			throw new Error("Joins must be valid population options")
		}

		return repository.populate<T>(joins)
	}

	// Soft delete
	async softDelete(
		repository: EntityDocument,
		options?: IDatabaseSoftDeleteOptions
	): Promise<EntityDocument> {
		if (!repository || !(repository instanceof Document)) {
			throw new Error("Repository must be a valid document")
		}

		repository.deletedAt = new Date()
		repository.deleted = true
		repository.deletedBy = options?.actionBy

		return repository.save(options)
	}

	async restore(
		repository: EntityDocument,
		options?: IDatabaseSaveOptions
	): Promise<EntityDocument> {
		if (!repository || !(repository instanceof Document)) {
			throw new Error("Repository must be a valid document")
		}

		repository.deletedAt = undefined
		repository.deletedBy = undefined
		repository.deleted = false
		repository.updatedAt = new Date()
		repository.updatedBy = options?.actionBy

		return repository.save(options)
	}

	// Bulk
	async createMany<T extends Partial<Entity>>(
		data: T[],
		options?: IDatabaseCreateManyOptions
	): Promise<InsertManyResult<Entity>> {
		if (!data || !Array.isArray(data) || data.length === 0) {
			throw new Error("Data must be a non-empty array")
		}

		// Validate data structure
		const hasInvalidItem = data.some(
			item =>
				!item || typeof item !== "object" || Object.keys(item).length === 0
		)

		if (hasInvalidItem) {
			throw new Error("Data contains invalid items")
		}

		const now = new Date()
		return this._repository.insertMany(
			data.map(e => {
				return {
					...e,
					createdAt: now,
					updatedAt: now,
					createdBy: options?.actionBy
				} as unknown as Entity
			}),
			{
				...options,
				rawResult: true
			}
		)
	}

	async updateMany<T = Entity>(
		find: RootFilterQuery<Entity>,
		data: T,
		options?: IDatabaseUpdateManyOptions
	): Promise<UpdateResult<Entity>> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		if (!data || typeof data !== "object" || Object.keys(data).length === 0) {
			throw new Error("Data must be a non-empty object")
		}

		return this._repository.updateMany(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			{
				$set: {
					...data,
					updatedAt: new Date(),
					updatedBy: options?.actionBy
				}
			},
			options
		)
	}

	async updateManyRaw(
		find: RootFilterQuery<Entity>,
		data: UpdateQuery<Entity>,
		options?: IDatabaseUpdateManyOptions
	): Promise<UpdateResult<Entity>> {
		if (!find || typeof find !== "object" || Object.keys(find).length === 0) {
			throw new Error("Find criteria must be a non-empty object")
		}

		if (!Array.isArray(data)) {
			throw new Error("Data must be an array")
		}

		// Validate data structure
		const hasInvalidOperation = data.some(
			operation =>
				!operation ||
				typeof operation !== "object" ||
				Object.keys(operation).length === 0
		)

		if (hasInvalidOperation) {
			throw new Error("Data contains invalid operations")
		}

		const setIndexOf = data.findLastIndex(e => e["$set"])
		if (setIndexOf > -1) {
			data[setIndexOf]["$set"].updatedAt = new Date()
			data[setIndexOf]["$set"].updatedBy = options?.actionBy
		} else {
			data.push({
				$set: {
					updatedAt: new Date(),
					updatedBy: options?.actionBy
				}
			})
		}

		return this._repository.updateMany(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			data,
			options
		)
	}

	async deleteMany(
		find?: RootFilterQuery<Entity>,
		options?: IDatabaseDeleteManyOptions
	): Promise<DeleteResult> {
		// Allow find to be optional, but if provided it must be a valid object
		if (
			find !== undefined &&
			(typeof find !== "object" || Object.keys(find).length === 0)
		) {
			throw new Error("If provided, find criteria must be a non-empty object")
		}

		return this._repository.deleteMany(
			{
				...find,
				...(!options?.withDeleted && {
					deleted: false
				})
			},
			{ ...options, rawResult: true }
		)
	}

	async softDeleteMany(
		find?: RootFilterQuery<Entity>,
		options?: IDatabaseSoftDeleteOptions
	): Promise<UpdateResult<Entity>> {
		// Allow find to be optional, but if provided it must be a valid object
		if (
			find !== undefined &&
			(typeof find !== "object" || Object.keys(find).length === 0)
		) {
			throw new Error("If provided, find criteria must be a non-empty object")
		}

		return this._repository.updateMany(
			{
				...find,
				deleted: false
			},
			{
				$set: {
					deletedAt: new Date(),
					deleted: true,
					deletedBy: options?.actionBy
				}
			},
			options
		)
	}

	async restoreMany(
		find?: RootFilterQuery<Entity>,
		options?: IDatabaseSaveOptions
	): Promise<UpdateResult<Entity>> {
		// Allow find to be optional, but if provided it must be a valid object
		if (
			find !== undefined &&
			(typeof find !== "object" || Object.keys(find).length === 0)
		) {
			throw new Error("If provided, find criteria must be a non-empty object")
		}

		return this._repository.updateMany(
			{
				...find,
				deleted: true
			},
			{
				$set: {
					deletedAt: undefined,
					deletedBy: undefined,
					deleted: false,
					updatedAt: new Date(),
					updatedBy: options?.actionBy
				}
			},
			options
		)
	}

	// Raw
	async aggregate<AggregateResponse, AggregatePipeline extends PipelineStage>(
		pipelines: AggregatePipeline[],
		options?: IDatabaseAggregateOptions
	): Promise<AggregateResponse[]> {
		if (!Array.isArray(pipelines)) {
			throw new Error("Must in array")
		}

		const newPipelines: PipelineStage[] = [
			{
				$match: {
					...(!options?.withDeleted && {
						deleted: false
					})
				}
			},
			...pipelines
		]

		const aggregate =
			this._repository.aggregate<AggregateResponse>(newPipelines)

		if (options?.session) {
			aggregate.session(options?.session)
		}

		aggregate.option({
			maxTimeMS: options?.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS
		})

		return aggregate.exec()
	}

	async findAllAggregate<
		AggregateResponse,
		AggregatePipeline extends PipelineStage = PipelineStage
	>(
		pipelines: AggregatePipeline[],
		options?: IDatabaseFindAllAggregateOptions
	): Promise<AggregateResponse[]> {
		if (!Array.isArray(pipelines)) {
			throw new Error("Must in array")
		}

		const newPipelines: PipelineStage[] = [
			{
				$match: {
					...(!options?.withDeleted && {
						deleted: false
					})
				}
			},
			...pipelines
		]

		if (options?.order) {
			const keysOrder = Object.keys(options?.order)
			newPipelines.push({
				$sort: keysOrder.reduce(
					(a, b) => ({
						...a,
						[b]: options.order![b] === "asc" ? 1 : -1
					}),
					{}
				)
			})
		}

		if (options?.paging) {
			newPipelines.push(
				{
					$limit: options.paging.limit + options.paging.offset
				},
				{ $skip: options.paging.offset }
			)
		}

		const aggregate =
			this._repository.aggregate<AggregateResponse>(newPipelines)

		if (options?.session) {
			aggregate.session(options?.session)
		}

		aggregate.option({
			maxTimeMS: options?.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS
		})

		return aggregate
	}

	async getTotalAggregate<AggregatePipeline extends PipelineStage>(
		pipelines: AggregatePipeline[],
		options?: IDatabaseAggregateOptions
	): Promise<number> {
		if (!Array.isArray(pipelines)) {
			throw new Error("Must in array")
		}

		const newPipelines: PipelineStage[] = [
			{
				$match: {
					...(!options?.withDeleted && {
						deleted: false
					})
				}
			},
			...pipelines,
			{
				$group: {
					_id: null,
					count: { $sum: 1 }
				}
			}
		]

		const aggregate = this._repository.aggregate(newPipelines)

		if (options?.session) {
			aggregate.session(options.session)
		}

		aggregate.option({
			maxTimeMS: options?.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS
		})

		const raw = await aggregate
		return raw && raw.length > 0 ? raw[0].count : 0
	}

	/**
	 * Cursor-based pagination avoiding slow skip/offset scans on large collections.
	 * Fetches limit + 1 documents ordered by `_id` to determine `hasMore` and `nextCursor`.
	 */
	async findAllCursor<T extends { _id: string } = EntityDocument>(
		find: RootFilterQuery<Entity> | undefined,
		options: IDatabaseCursorOptions
	): Promise<IDatabaseCursorResult<T>> {
		const direction = options.direction ?? "desc"
		const cursorFilter = options.cursor
			? {
					_id:
						direction === "asc"
							? { $gt: options.cursor }
							: { $lt: options.cursor }
				}
			: {}

		const query = this._repository.find<T>({
			...find,
			...cursorFilter,
			...(!options.withDeleted && {
				deleted: false
			})
		})

		if (options.select) {
			query.select(options.select)
		}

		if (options.join) {
			query.populate(
				(typeof options.join === "boolean" && options.join
					? this._join
					: options.join) as PopulateOptions | (string | PopulateOptions)[]
			)
		}

		if (options.session) {
			query.session(options.session)
		}

		query
			.sort({ _id: direction === "asc" ? 1 : -1 })
			.limit(options.limit + 1)
			.maxTimeMS(options.timeoutMs ?? DEFAULT_QUERY_TIMEOUT_MS)

		const docs = await query.exec()
		const hasMore = docs.length > options.limit
		const items = hasMore ? docs.slice(0, options.limit) : docs
		const nextCursor =
			hasMore && items.length > 0 ? String(items[items.length - 1]._id) : null

		return { items, nextCursor, hasMore }
	}

	/**
	 * Counts documents grouped by a given field path.
	 */
	async countByField(
		field: string,
		find?: RootFilterQuery<Entity>,
		options?: IDatabaseAggregateOptions
	): Promise<Record<string, number>> {
		const rows = await this.aggregate<
			{ _id: string | number | null; count: number },
			PipelineStage
		>(
			[
				...(find ? [{ $match: find }] : []),
				{ $group: { _id: `$${field}`, count: { $sum: 1 } } }
			],
			options
		)
		const result: Record<string, number> = {}
		for (const row of rows) {
			result[String(row._id)] = row.count
		}
		return result
	}

	/**
	 * Executes multiple write operations in a single MongoDB round-trip.
	 */
	async bulkWrite(
		operations: AnyBulkWriteOperation<any>[],
		options?: IDatabaseBulkWriteOptions
	): Promise<BulkWriteResult> {
		return this._repository.bulkWrite(operations, {
			ordered: options?.ordered ?? false,
			session: options?.session
		})
	}

	async model(): Promise<Model<Entity>> {
		return this._repository
	}
}
