import type BScroll from "@better-scroll/core"
import { useElementBounding } from "@vueuse/core"
import { nextTick, ref } from "vue"
import type { Ref } from "vue"

export const TAB_DATA_ID = "data-tab-id"

export function useTabScroll(activeTabId: Ref<string>) {
	const bsWrapper = ref<HTMLElement | null>(null)
	const { width: bsWrapperWidth, left: bsWrapperLeft } =
		useElementBounding(bsWrapper)
	const bsScroll = ref<{ instance: BScroll | null } | null>(null)
	const tabRef = ref<HTMLElement | null>(null)

	function scrollByClientX(clientX: number): void {
		const instance = bsScroll.value?.instance
		if (!instance) return

		const currentX = clientX - bsWrapperLeft.value
		const deltaX = currentX - bsWrapperWidth.value / 2
		const rightX = instance.maxScrollX - instance.x
		const update =
			deltaX > 0 ? Math.max(-deltaX, rightX) : Math.min(-deltaX, -instance.x)

		instance.scrollBy(update, 0, 300)
	}

	async function scrollToActiveTab(): Promise<void> {
		await nextTick()
		if (!tabRef.value) return

		const { children } = tabRef.value
		for (let i = 0; i < children.length; i += 1) {
			const child = children[i]
			const tabId = child.getAttribute(TAB_DATA_ID)
			if (tabId === activeTabId.value) {
				const { left, width } = child.getBoundingClientRect()
				const clientX = left + width / 2
				setTimeout(() => scrollByClientX(clientX), 50)
				break
			}
		}
	}

	function removeFocus(): void {
		if (document.activeElement instanceof HTMLElement) {
			document.activeElement.blur()
		}
	}

	return {
		bsWrapper,
		bsScroll,
		tabRef,
		scrollToActiveTab,
		removeFocus
	}
}
