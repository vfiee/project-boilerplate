import { Logger } from "@nestjs/common"
import type { Schema } from "mongoose"

export interface ISlowQueryEvent {
	operation: string
	durationMs: number
	thresholdMs: number
	collection?: string
}

export interface ISlowQueryPluginOptions {
	thresholdMs?: number
	onSlowQuery?: (event: ISlowQueryEvent) => void
}

export const DEFAULT_SLOW_QUERY_THRESHOLD_MS = 200

const TRACKED_HOOKS = ["find", "findOne", "countDocuments"] as const

/**
 * Mongoose schema plugin that logs or notifies only when a query exceeds
 * thresholdMs — safe to enable in production without full debug logging noise.
 */
export function createSlowQueryPlugin(options: ISlowQueryPluginOptions = {}) {
	const thresholdMs = options.thresholdMs ?? DEFAULT_SLOW_QUERY_THRESHOLD_MS
	const logger = new Logger("DatabaseSlowQuery")

	const emit = (operation: string, startMs: number, collection?: string) => {
		const durationMs = Date.now() - startMs
		if (durationMs < thresholdMs) {
			return
		}
		const event: ISlowQueryEvent = {
			operation,
			durationMs,
			thresholdMs,
			...(collection ? { collection } : {})
		}
		if (options.onSlowQuery) {
			options.onSlowQuery(event)
		} else {
			logger.warn(
				`Slow query: op=${operation} collection=${collection ?? "unknown"} duration=${durationMs}ms threshold=${thresholdMs}ms`
			)
		}
	}

	return function slowQueryPlugin(schema: Schema): void {
		for (const hook of TRACKED_HOOKS) {
			schema.pre(hook, function (this: any) {
				this._slowQueryStartMs = Date.now()
			})
			schema.post(hook, function (this: any) {
				if (typeof this._slowQueryStartMs === "number") {
					emit(hook, this._slowQueryStartMs, this.model?.collection?.name)
				}
			})
		}

		schema.pre("aggregate", function (this: any) {
			this._slowQueryStartMs = Date.now()
		})
		schema.post("aggregate", function (this: any) {
			if (typeof this._slowQueryStartMs === "number") {
				emit("aggregate", this._slowQueryStartMs, this._model?.collection?.name)
			}
		})
	}
}
