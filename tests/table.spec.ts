import { effectScope } from "vue"
import { describe, expect, it, vi } from "vitest"
import { useTable } from "@/hooks/modules/table"

describe("useTable", () => {
	it("loads paginated data and supports search, reset, and page changes", async () => {
		const scope = effectScope()
		const fetcher = vi.fn(
			async (query: { page: number; perPage: number; keyword: string }) => {
				return {
					data: [{ id: query.page, name: query.keyword || "all" }],
					_metadata: { pagination: { total: 42 } }
				}
			}
		)

		const table = scope.run(() =>
			useTable<{ id: number; name: string }, { keyword: string }>({
				fetcher,
				initialParams: { keyword: "" },
				immediate: false
			})
		)!

		await table.load()
		expect(table.data.value).toEqual([{ id: 1, name: "all" }])
		expect(table.pagination.total).toBe(42)

		await table.handlePageChange(2)
		expect(table.pagination.page).toBe(2)
		expect(table.data.value).toEqual([{ id: 2, name: "all" }])

		await table.search({ keyword: "music" })
		expect(table.pagination.page).toBe(1)
		expect(table.data.value).toEqual([{ id: 1, name: "music" }])

		await table.reset()
		expect(table.searchParams.keyword).toBe("")
		expect(table.pagination.page).toBe(1)

		scope.stop()
	})
})
