<script setup lang="ts">
import BetterScroll from "@/components/betterScroll/index.vue"
import DarkModeContainer from "@/components/darkModeContainer/index.vue"
import FullScreen from "@/components/fullScreenIcon/index.vue"
import PageTab from "@/components/pageTab/index.vue"
import { useAppStore, useTabStore, useThemeStore } from "@/stores"
import { Icon } from "@iconify/vue"
import { storeToRefs } from "pinia"
import { watch } from "vue"
import { useRoute } from "vue-router"
import ContextMenu from "./context-menu.vue"
import ReloadButton from "./reloadButton.vue"
import { TAB_DATA_ID, useTabScroll } from "./useTabScroll"

defineOptions({
	name: "GlobalTab"
})

const route = useRoute()
const appStore = useAppStore()
const themeStore = useThemeStore()
const tabStore = useTabStore()
const { activeTabId } = storeToRefs(tabStore)

const { bsWrapper, bsScroll, tabRef, scrollToActiveTab, removeFocus } =
	useTabScroll(activeTabId)

function getContextMenuDisabledKeys(
	tabId: string
): ("closeCurrent" | "closeLeft")[] {
	return tabStore.isTabRetain(tabId) ? ["closeCurrent", "closeLeft"] : []
}

function refresh() {
	appStore.reloadPage(500)
}

watch(
	() => route.fullPath,
	() => tabStore.addTab(route)
)

watch(activeTabId, () => {
	scrollToActiveTab()
})

tabStore.initTabStore(route)
</script>

<template>
	<DarkModeContainer class="size-full flex-y-center px-16px shadow-tab">
		<div ref="bsWrapper" class="h-full flex-1-hidden">
			<BetterScroll
				ref="bsScroll"
				:options="{ scrollX: true, scrollY: false, click: appStore.isMobile }"
				@click="removeFocus">
				<div
					ref="tabRef"
					class="h-full flex pr-18px"
					:class="[
						themeStore.tab.mode === 'chrome'
							? 'items-end'
							: 'items-center gap-12px'
					]">
					<ContextMenu
						v-for="tab in tabStore.tabs"
						:key="tab.id"
						:tab-id="tab.id"
						:disabled-keys="getContextMenuDisabledKeys(tab.id)">
						<PageTab
							:[TAB_DATA_ID]="tab.id"
							:mode="themeStore.tab.mode"
							:dark-mode="themeStore.darkMode"
							:active="tab.id === tabStore.activeTabId"
							:active-color="themeStore.themeColor"
							:closable="!tabStore.isTabRetain(tab.id)"
							@click="tabStore.switchRouteByTab(tab)"
							@close="tabStore.removeTab(tab.id)">
							<template #prefix>
								<Icon
									:icon="tab.icon || ''"
									class="inline-block align-text-bottom text-16px" />
							</template>
							<div class="max-w-240px ellipsis-text">{{ tab.label }}</div>
						</PageTab>
					</ContextMenu>
				</div>
			</BetterScroll>
		</div>
		<ReloadButton :loading="!appStore.reloadFlag" @click="refresh" />
		<FullScreen
			:full="appStore.fullContent"
			@click="() => appStore.toggleFullContent()" />
	</DarkModeContainer>
</template>

<style scoped></style>
