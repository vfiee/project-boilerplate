<script setup lang="ts">
import { useBoolean } from "@/hooks"
import { isSafeExternalUrl } from "@/utils"
import { computed, onBeforeUnmount, ref } from "vue"

defineOptions({
	name: "IframeView"
})

const props = withDefaults(
	defineProps<{
		url: string
		width?: string
		height?: string
		containerClass?: string
		iframeClass?: string
	}>(),
	{
		width: "",
		height: "",
		containerClass: "",
		iframeClass: ""
	}
)

const iframe = ref<HTMLIFrameElement | null>(null)
const { bool: visible, setFalse, setTrue } = useBoolean(true)
const {
	bool: loading,
	setFalse: stopLoading,
	setTrue: startLoading
} = useBoolean(true)

const isValidUrl = computed(() => isSafeExternalUrl(props.url))

let timer: ReturnType<typeof setTimeout> | undefined

const refresh = () => {
	if (!isValidUrl.value) return
	if (timer) clearTimeout(timer)
	setFalse()
	startLoading()
	timer = setTimeout(() => {
		setTrue()
	}, 50)
}

onBeforeUnmount(() => {
	if (timer) clearTimeout(timer)
})

defineExpose({
	iframe,
	refresh
})
</script>

<template>
	<div
		class="size-full"
		:class="containerClass"
		:style="{ width: width || undefined, height: height || undefined }">
		<AAlert
			v-if="!isValidUrl"
			type="warning"
			show-icon
			message="无效或不受信任的页面地址（仅支持 HTTP/HTTPS）" />
		<ASpin v-else :spinning="loading" wrapper-class-name="size-full">
			<iframe
				v-if="visible"
				ref="iframe"
				:src="url"
				class="size-full border-0"
				:class="iframeClass"
				referrerpolicy="no-referrer"
				sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
				@load="stopLoading" />
		</ASpin>
	</div>
</template>
