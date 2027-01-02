<script setup lang="ts">
import { useAntdForm } from "@/hooks"
import type { Rule } from "ant-design-vue/es/form"
import { watch } from "vue"

defineOptions({
	name: "FormModal"
})

const open = defineModel<boolean>("open", { default: false })

const props = withDefaults(
	defineProps<{
		title: string
		model: Record<string, unknown>
		rules?: Record<string, Rule[]>
		loading?: boolean
		width?: number | string
		okText?: string
		cancelText?: string
		labelCol?: Record<string, unknown>
		wrapperCol?: Record<string, unknown>
		resetOnClose?: boolean
	}>(),
	{
		loading: false,
		width: 560,
		okText: "确认",
		cancelText: "取消",
		resetOnClose: true
	}
)

const emit = defineEmits<{
	submit: []
	cancel: []
}>()

const { formRef, validate, resetFields } = useAntdForm()

async function handleOk() {
	try {
		await validate()
	} catch {
		return
	}
	emit("submit")
}

function handleCancel() {
	open.value = false
	emit("cancel")
}

watch(open, visible => {
	if (!visible && props.resetOnClose) {
		resetFields()
	}
})

defineExpose({
	formRef,
	validate,
	resetFields
})
</script>

<template>
	<AModal
		v-model:open="open"
		:title="title"
		:width="width"
		:confirm-loading="loading"
		:ok-text="okText"
		:cancel-text="cancelText"
		destroy-on-close
		@ok="handleOk"
		@cancel="handleCancel">
		<AForm
			ref="formRef"
			:model="model"
			:rules="rules"
			:label-col="labelCol"
			:wrapper-col="wrapperCol"
			layout="vertical"
			class="pt-8px">
			<slot />
		</AForm>
	</AModal>
</template>
