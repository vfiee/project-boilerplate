<script setup lang="ts">
import { useEventListener } from "@vueuse/core"
import type { SelectValue } from "ant-design-vue/es/select"
import { message } from "ant-design-vue"
import { findIndex } from "es-toolkit/compat"
import { computed, ref, watch } from "vue"
import {
	getEnvs,
	isValidGatewayUrl,
	normalizeGatewayUrl,
	useEnvStore
} from "./store"
import type { PickerEnvItem } from "./store"

defineOptions({
	name: "PickerEnv"
})

interface Props {
	envs?: PickerEnvItem[]
}

const props = withDefaults(defineProps<Props>(), {
	envs: () => []
})

const envStore = useEnvStore(getEnvs(props.envs))
const selectedEnv = ref<string | undefined>(envStore.currentEnv.value?.env)
const customGatewayInput = ref(envStore.customGatewayUrl.value)
const urlError = ref("")
const columnsFieldNames = { label: "name", value: "env" }

const activeEnvConfig = computed(() =>
	envStore.envs.value.find(item => item.env === selectedEnv.value)
)

const previewModules = computed(() => {
	const modules = activeEnvConfig.value?.modules ?? {}
	const override = normalizeGatewayUrl(customGatewayInput.value)
	const validOverride = override && isValidGatewayUrl(override) ? override : ""
	return Object.entries(modules).map(([key, mod]) => ({
		key,
		url: validOverride
			? `${validOverride}/${mod.proxyPrefix}`
			: import.meta.env.DEV
				? `/${mod.proxyPrefix}`
				: mod.url
	}))
})

watch(
	() => envStore.visible.value,
	visible => {
		if (visible) {
			selectedEnv.value = envStore.currentEnv.value?.env
			customGatewayInput.value = envStore.customGatewayUrl.value
			urlError.value = ""
		}
	}
)

useEventListener(window, "keydown", (event: KeyboardEvent) => {
	const isShortcut =
		(event.ctrlKey || event.metaKey) &&
		event.shiftKey &&
		event.key.toLowerCase() === "e"
	if (!isShortcut) return
	event.preventDefault()
	envStore.toggle()
})

const onConfirm = () => {
	const trimmed = customGatewayInput.value.trim()
	if (trimmed && !isValidGatewayUrl(trimmed)) {
		urlError.value =
			"请输入合法的 HTTP/HTTPS 地址（例如 http://127.0.0.1:7002）"
		return
	}
	urlError.value = ""

	const index = findIndex(envStore.envs.value, { env: selectedEnv.value })
	envStore.setCurrentEnvByIndex(index)
	envStore.setCustomGatewayUrl(trimmed)
	envStore.hide()

	const envName = envStore.currentEnv.value?.name ?? ""
	message.success(
		trimmed
			? `已切换到 ${envName}（自定义网关：${normalizeGatewayUrl(trimmed)}）`
			: `已切换到 ${envName}`
	)
}

const onResetCustom = () => {
	customGatewayInput.value = ""
	urlError.value = ""
}

const onEnvChange = (envName: SelectValue) => {
	selectedEnv.value = typeof envName === "string" ? envName : undefined
}
</script>

<template>
	<a-modal
		v-model:open="envStore.visible.value"
		title="切换环境与请求地址"
		centered
		destroy-on-close
		:width="520"
		ok-text="确认"
		cancel-text="取消"
		@ok="onConfirm"
		@cancel="envStore.hide">
		<div class="flex flex-col gap-16px py-8px">
			<div class="flex flex-col gap-6px">
				<span class="text-13px font-medium">预设环境</span>
				<a-select
					class="w-full"
					:value="selectedEnv"
					placeholder="请选择要切换的环境"
					:options="envStore.mapColumns.value"
					:field-names="columnsFieldNames"
					@change="onEnvChange" />
			</div>

			<div class="flex flex-col gap-6px">
				<div class="flex-y-center justify-between">
					<span class="text-13px font-medium">自定义网关地址（可选）</span>
					<a-button
						v-if="customGatewayInput"
						type="link"
						size="small"
						class="px-0"
						@click="onResetCustom">
						恢复默认
					</a-button>
				</div>
				<a-input
					v-model:value="customGatewayInput"
					allow-clear
					placeholder="例如 http://127.0.0.1:7002（留空使用预设）"
					@input="urlError = ''" />
				<span v-if="urlError" class="text-12px text-error">{{ urlError }}</span>
				<span class="text-12px opacity-60">
					快捷键：Ctrl + Shift + E（macOS 为 Cmd + Shift + E）
				</span>
			</div>

			<div
				v-if="previewModules.length"
				class="rounded-6px border border-solid border-gray-200 dark:border-gray-700 p-10px">
				<div class="text-12px font-medium opacity-70 pb-6px">
					当前生效地址预览
				</div>
				<div
					v-for="item in previewModules"
					:key="item.key"
					class="flex items-center justify-between gap-12px text-12px py-2px">
					<span class="opacity-70">{{ item.key }}</span>
					<code class="truncate">{{ item.url }}</code>
				</div>
			</div>
		</div>
	</a-modal>
</template>
