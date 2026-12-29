<script setup lang="ts">
import BScroll from "@better-scroll/core"
import type { Options } from "@better-scroll/core"
import { useElementSize } from "@vueuse/core"
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue"

defineOptions({ name: "BetterScroll" })

interface Props {
	options?: Options
}

const props = withDefaults(defineProps<Props>(), {
	options: () => ({})
})

const bsWrapper = ref<HTMLElement | null>(null)
const bsContent = ref<HTMLElement | null>(null)
const { width: wrapWidth } = useElementSize(bsWrapper)
const { width, height } = useElementSize(bsContent)

const instance = ref<BScroll | null>(null)
const isScrollY = computed(() => Boolean(props.options.scrollY))

function initBetterScroll() {
	if (!bsWrapper.value) return
	instance.value = new BScroll(bsWrapper.value, props.options)
}

watch([wrapWidth, width, height], () => {
	instance.value?.refresh()
})

onMounted(() => {
	initBetterScroll()
})

onBeforeUnmount(() => {
	instance.value?.destroy()
	instance.value = null
})

defineExpose({ instance })
</script>

<template>
	<div ref="bsWrapper" class="h-full text-left">
		<div ref="bsContent" class="inline-block" :class="{ 'h-full': !isScrollY }">
			<slot></slot>
		</div>
	</div>
</template>
