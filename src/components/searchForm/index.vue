<script setup lang="ts">
import { Icon } from "@iconify/vue"
import { ref } from "vue"

defineOptions({
	name: "SearchForm"
})

const props = withDefaults(
	defineProps<{
		model: Record<string, unknown>
		loading?: boolean
		submitText?: string
		resetText?: string
		showReset?: boolean
		/** 是否启用展开/收起（配合 #more 插槽使用） */
		collapsible?: boolean
		/** 初始是否收起，默认 true */
		defaultCollapsed?: boolean
	}>(),
	{
		loading: false,
		submitText: "查询",
		resetText: "重置",
		showReset: true,
		collapsible: false,
		defaultCollapsed: true
	}
)

const emit = defineEmits<{
	search: []
	reset: []
}>()

const collapsed = ref(props.collapsible ? props.defaultCollapsed : false)

function toggleCollapse() {
	collapsed.value = !collapsed.value
}

defineExpose({
	collapsed,
	toggle: toggleCollapse
})
</script>

<template>
	<AForm
		layout="inline"
		:model="model"
		class="search-form flex flex-wrap items-center gap-y-12px gap-x-12px"
		@keyup.enter="emit('search')">
		<slot />
		<template v-if="!collapsed">
			<slot name="more" />
		</template>
		<AFormItem class="mr-0">
			<ASpace :size="8">
				<AButton type="primary" :loading="loading" @click="emit('search')">
					{{ submitText }}
				</AButton>
				<AButton v-if="showReset" :disabled="loading" @click="emit('reset')">
					{{ resetText }}
				</AButton>
				<slot name="actions" />
				<AButton
					v-if="collapsible && $slots.more"
					type="link"
					class="px-4px flex-center gap-2px"
					@click="toggleCollapse">
					{{ collapsed ? "展开" : "收起" }}
					<Icon
						:icon="collapsed ? 'ph:caret-down' : 'ph:caret-up'"
						class="text-14px" />
				</AButton>
			</ASpace>
		</AFormItem>
	</AForm>
</template>

<style scoped>
.search-form :deep(.ant-form-item) {
	margin-inline-end: 0;
}
</style>
