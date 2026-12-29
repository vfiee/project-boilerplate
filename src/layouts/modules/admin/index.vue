<script setup lang="ts">
import { adminLayoutProps } from "./props"
import { useAdminLayout } from "./useAdminLayout"

defineOptions({
	name: "AdminLayout"
})

const slots = defineSlots()
const props = defineProps(adminLayoutProps)
const emits = defineEmits<{
	"update:siderCollapse": [collapse: boolean]
}>()

const {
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
} = useAdminLayout(props, slots)

function handleClickMask() {
	emits("update:siderCollapse", true)
}
</script>
<template>
	<div class="relative h-full" :class="[commonClass]" :style="cssVars">
		<div
			:id="isWrapperScroll ? scrollElId : undefined"
			class="h-full flex-col"
			:class="[
				commonClass,
				scrollWrapperClass,
				{ 'overflow-y-auto': isWrapperScroll }
			]">
			<!-- Header -->
			<template v-if="showHeader">
				<header
					v-show="!fullContent"
					class="flex-shrink-0 layout-header"
					:class="[
						commonClass,
						headerClass,
						headerLeftGapClass,
						{ 'absolute top-0 left-0 w-full': fixedHeaderAndTab }
					]">
					<slot name="header"></slot>
				</header>
				<div
					v-show="!fullContent && fixedHeaderAndTab"
					class="flex-shrink-0 overflow-hidden layout-header-placement"></div>
			</template>

			<!-- Tab -->
			<template v-if="showTab">
				<div
					class="flex-shrink-0 layout-tab"
					:class="[
						commonClass,
						tabClass,
						{ 'top-0!': fullContent || !showHeader },
						leftGapClass,
						{ 'absolute left-0 w-full': fixedHeaderAndTab }
					]">
					<slot name="tab"></slot>
				</div>
				<div
					v-show="fullContent || fixedHeaderAndTab"
					class="flex-shrink-0 overflow-hidden layout-tab-placement"></div>
			</template>

			<!-- Sider -->
			<template v-if="showSider">
				<aside
					v-show="!fullContent"
					class="absolute left-0 top-0 h-full"
					:class="[
						commonClass,
						siderClass,
						siderPaddingClass,
						siderCollapse ? 'layout-sider_collapsed' : 'layout-sider'
					]">
					<slot name="sider"></slot>
				</aside>
			</template>

			<!-- Mobile Sider -->
			<template v-if="showMobileSider">
				<aside
					class="absolute left-0 top-0 h-full w-0 bg-white layout-mobile-sider"
					:class="[
						commonClass,
						mobileSiderClass,
						siderCollapse ? 'overflow-hidden' : 'layout-sider'
					]">
					<slot name="sider"></slot>
				</aside>
				<div
					v-show="!siderCollapse"
					class="absolute left-0 top-0 h-full w-full bg-[rgba(0,0,0,0.2)] layout-mobile-sider-mask"
					@click="handleClickMask"></div>
			</template>

			<!-- Main Content -->
			<main
				:id="isContentScroll ? scrollElId : undefined"
				class="flex-col flex-grow"
				:class="[
					commonClass,
					contentClass,
					leftGapClass,
					{ 'overflow-y-auto': isContentScroll }
				]">
				<slot></slot>
			</main>

			<!-- Footer -->
			<template v-if="showFooter">
				<footer
					v-show="!fullContent"
					class="flex-shrink-0 layout-footer"
					:class="[
						commonClass,
						footerClass,
						footerLeftGapClass,
						{ 'absolute left-0 bottom-0 w-full': fixedFooter }
					]">
					<slot name="footer"></slot>
				</footer>
				<div
					v-show="!fullContent && fixedFooter"
					class="flex-shrink-0 overflow-hidden layout-footer-placement"></div>
			</template>
		</div>
	</div>
</template>
<style lang="less" scoped>
/* @type */

.layout-header,
.layout-header-placement {
	height: var(--admin-header-height);
}

.layout-header {
	z-index: var(--admin-header-z-index);
}

.layout-tab {
	top: var(--admin-header-height);
	height: var(--admin-tab-height);
	z-index: var(--admin-tab-z-index);
}

.layout-tab-placement {
	height: var(--admin-tab-height);
}

.layout-sider {
	width: var(--admin-sider-width);
	z-index: var(--admin-sider-z-index);
}

.layout-mobile-sider {
	z-index: var(--admin-sider-z-index);
}

.layout-mobile-sider-mask {
	z-index: var(--admin-mobile-sider-z-index);
}

.layout-sider_collapsed {
	width: var(--admin-sider-collapsed-width);
	z-index: var(--admin-sider-z-index);
}

.layout-footer,
.layout-footer-placement {
	height: var(--admin-footer-height);
}

.layout-footer {
	z-index: var(--admin-footer-z-index);
}

.left-gap {
	padding-left: var(--admin-sider-width);
}

.left-gap_collapsed {
	padding-left: var(--admin-sider-collapsed-width);
}

.sider-padding-top {
	padding-top: var(--admin-header-height);
}

.sider-padding-bottom {
	padding-bottom: var(--admin-footer-height);
}
</style>
