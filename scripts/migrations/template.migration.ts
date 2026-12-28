/**
 * Idempotent database index / backfill migration template.
 * Always make up() safe to run multiple times.
 */
export interface IMigrationContext {
	ensureIndex: (
		collection: string,
		spec: Record<string, 1 | -1>,
		options?: Record<string, unknown>
	) => Promise<void>
}

export async function up(ctx: IMigrationContext): Promise<void> {
	await ctx.ensureIndex("Users", { roles: 1 }, { background: true })
}
