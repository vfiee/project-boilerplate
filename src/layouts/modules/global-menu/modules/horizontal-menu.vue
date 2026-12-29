<script setup lang="ts">
import { GLOBAL_HEADER_MENU_ID } from "@/config"
import { useRouterStore, useThemeStore } from "@/stores"
import { useMenu } from "../share"

defineOptions({
	name: "HorizontalMenu"
})

const themeStore = useThemeStore()
const routeStore = useRouterStore()
const { selectedKey, handleClickMenu } = useMenu()
</script>

<template>
	<Teleport :to="`#${GLOBAL_HEADER_MENU_ID}`">
		<AMenu
			mode="horizontal"
			:selected-keys="[selectedKey]"
			:items="routeStore.menus"
			class="horizontal-menu size-full transition-300 border-0!"
			:class="{ 'bg-container!': themeStore.darkMode }"
			:style="{ lineHeight: themeStore.header.height + 'px' }"
			@click="handleClickMenu" />
	</Teleport>
</template>

<style lang="scss" scoped></style>
