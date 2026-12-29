<script setup lang="ts">
import { useAntdForm } from "@/hooks"
import type { UserGender } from "@/services/modules/user/types"
import type { Rule } from "ant-design-vue/es/form"
import type { ProfileFormModel } from "../useProfile"

defineOptions({
	name: "ProfileForm"
})

const model = defineModel<ProfileFormModel>({ required: true })

defineProps<{
	saving?: boolean
}>()

const emit = defineEmits<{
	submit: []
	reset: []
}>()

const { formRef, validate } = useAntdForm()

const rules: Record<string, Rule[]> = {
	name: [{ required: true, message: "请输入姓名/昵称" }],
	gender: [{ required: true, message: "请选择性别" }]
}

const genderOptions: Array<{ label: string; value: UserGender }> = [
	{ label: "男", value: "MALE" },
	{ label: "女", value: "FEMALE" }
]

async function handleSubmit() {
	await validate()
	emit("submit")
}
</script>

<template>
	<AForm
		ref="formRef"
		:model="model"
		:rules="rules"
		layout="vertical"
		class="max-w-420px">
		<AFormItem label="头像 URL" name="avatarUrl">
			<AInput
				v-model:value="model.avatarUrl"
				placeholder="上传后自动回填，也可手动输入" />
		</AFormItem>
		<AFormItem label="姓名 / 昵称" name="name">
			<AInput v-model:value="model.name" placeholder="请输入姓名/昵称" />
		</AFormItem>
		<AFormItem label="性别" name="gender">
			<ARadioGroup v-model:value="model.gender" :options="genderOptions" />
		</AFormItem>
		<AFormItem label="国家 / 地区" name="country">
			<AInput v-model:value="model.country" placeholder="可选，如 CN" />
		</AFormItem>
		<AFormItem>
			<ASpace>
				<AButton type="primary" :loading="saving" @click="handleSubmit">
					保存修改
				</AButton>
				<AButton @click="emit('reset')">重置</AButton>
			</ASpace>
		</AFormItem>
	</AForm>
</template>
