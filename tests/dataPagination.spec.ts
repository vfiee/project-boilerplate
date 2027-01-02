import { mount } from "@vue/test-utils"
import Antd from "ant-design-vue"
import { describe, expect, it } from "vitest"
import DataPagination from "@/components/dataPagination/index.vue"

describe("DataPagination", () => {
	it("renders total count on the left and emits change event", async () => {
		const wrapper = mount(DataPagination, {
			global: {
				plugins: [Antd]
			},
			props: {
				page: 1,
				pageSize: 10,
				total: 35
			}
		})

		expect(wrapper.text()).toContain("共 35 条")
		const page2 = wrapper.find(".ant-pagination-item-2")
		expect(page2.exists()).toBe(true)
		await page2.trigger("click")
		expect(wrapper.emitted("change")?.[0]).toEqual([2, 10])
	})
})
