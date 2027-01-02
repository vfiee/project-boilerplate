import { mount } from "@vue/test-utils"
import Antd from "ant-design-vue"
import { describe, expect, it } from "vitest"
import SearchForm from "@/components/searchForm/index.vue"

describe("SearchForm", () => {
	it("emits search and reset events and toggles collapsible #more slot", async () => {
		const wrapper = mount(SearchForm, {
			global: {
				plugins: [Antd],
				stubs: { Icon: true }
			},
			props: {
				model: { keyword: "", status: "" },
				collapsible: true,
				defaultCollapsed: true
			},
			slots: {
				default: '<div class="primary-field">keyword</div>',
				more: '<div class="extra-field">status</div>'
			}
		})

		const textOf = (btn: { text: () => string }) =>
			btn.text().replace(/\s+/g, "")

		expect(wrapper.find(".primary-field").exists()).toBe(true)
		expect(wrapper.find(".extra-field").exists()).toBe(false)

		const toggleBtn = wrapper
			.findAll("button")
			.find(btn => textOf(btn).includes("展开"))
		expect(toggleBtn).toBeDefined()
		await toggleBtn!.trigger("click")
		expect(wrapper.find(".extra-field").exists()).toBe(true)

		const searchBtn = wrapper
			.findAll("button")
			.find(btn => textOf(btn).includes("查询"))
		await searchBtn!.trigger("click")
		expect(wrapper.emitted("search")).toHaveLength(1)

		const resetBtn = wrapper
			.findAll("button")
			.find(btn => textOf(btn).includes("重置"))
		await resetBtn!.trigger("click")
		expect(wrapper.emitted("reset")).toHaveLength(1)
	})
})
