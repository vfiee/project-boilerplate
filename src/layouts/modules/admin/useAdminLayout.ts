import { computed } from "vue"
import type { Slots } from "vue"
import { createLayoutCssVars } from "./props"
import type { AdminLayoutProps } from "./props"

export function useAdminLayout(props: AdminLayoutProps, slots: Slots) {
	const cssVars = computed(() => createLayoutCssVars(props))

	// visibility
	const showHeader = computed(
		() => Boolean(slots.header) && props.headerVisible
	)
	const showTab = computed(() => Boolean(slots.tab) && props.tabVisible)
	const showSider = computed(
		() => !props.isMobile && Boolean(slots.sider) && props.siderVisible
	)
	const showMobileSider = computed(
		() => props.isMobile && Boolean(slots.sider) && props.siderVisible
	)
	const showFooter = computed(
		() => Boolean(slots.footer) && props.footerVisible
	)

	// scroll & direction
	const isWrapperScroll = computed(() => props.scrollMode === "wrapper")
	const isContentScroll = computed(() => props.scrollMode === "content")
	const isVertical = computed(() => props.mode === "vertical")
	const isHorizontal = computed(() => props.mode === "horizontal")

	const fixedHeaderAndTab = computed(
		() => props.fixedTop || (isHorizontal.value && isWrapperScroll.value)
	)

	// spacing classes
	const leftGapClass = computed(() => {
		if (!props.fullContent && showSider.value) {
			return props.siderCollapse ? "left-gap_collapsed" : "left-gap"
		}
		return ""
	})

	const headerLeftGapClass = computed(() =>
		isVertical.value ? leftGapClass.value : ""
	)

	const footerLeftGapClass = computed(() => {
		const isUnfixedHorizontalWrapper =
			isHorizontal.value && isWrapperScroll.value && !props.fixedFooter
		const isRightHorizontalFooter = isHorizontal.value && props.rightFooter
		return isVertical.value ||
			isUnfixedHorizontalWrapper ||
			isRightHorizontalFooter
			? leftGapClass.value
			: ""
	})

	const siderPaddingClass = computed(() => {
		const cls: string[] = []
		if (showHeader.value && !headerLeftGapClass.value) {
			cls.push("sider-padding-top")
		}
		if (showFooter.value && !footerLeftGapClass.value) {
			cls.push("sider-padding-bottom")
		}
		return cls.join(" ")
	})

	return {
		cssVars,
		showHeader,
		showTab,
		showSider,
		showMobileSider,
		showFooter,
		isWrapperScroll,
		isContentScroll,
		fixedHeaderAndTab,
		leftGapClass,
		headerLeftGapClass,
		footerLeftGapClass,
		siderPaddingClass
	}
}
