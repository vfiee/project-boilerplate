<script setup lang="ts">
import { useAntdForm, useFormRules } from "@/hooks"
import { useAuthStore } from "@/stores"
import { computed, reactive } from "vue"
import { useLoginModule } from "../share"

defineOptions({
	name: "Register"
})

const authStore = useAuthStore()
const { updateLoginModule } = useLoginModule()
const { formRef, validate } = useAntdForm()

const model = reactive({
	email: "",
	name: "",
	country: "",
	password: "",
	confirmPassword: ""
})

const rules = computed(() => {
	const { formRules, createConfirmPwdRule, createRequiredRule } = useFormRules()

	return {
		email: formRules.email,
		name: [createRequiredRule("请输入昵称/姓名")],
		password: formRules.pwd,
		confirmPassword: createConfirmPwdRule(() => model.password)
	}
})

async function handleSubmit() {
	await validate()
	await authStore.register({
		email: model.email.trim(),
		name: model.name.trim(),
		country: model.country.trim() || undefined,
		password: model.password,
		registerSource: "web"
	})
	window.$message?.success("注册成功，请登录")
	updateLoginModule("pwd-login")
}
</script>

<template>
	<AForm
		ref="formRef"
		:model="model"
		:rules="rules"
		@keyup.enter="handleSubmit">
		<AFormItem name="email">
			<AInput
				v-model:value="model.email"
				size="large"
				placeholder="请输入邮箱" />
		</AFormItem>
		<AFormItem name="name">
			<AInput
				v-model:value="model.name"
				size="large"
				placeholder="请输入姓名/昵称" />
		</AFormItem>
		<AFormItem name="country">
			<AInput
				v-model:value="model.country"
				size="large"
				placeholder="国家/地区（可选，如 CN）" />
		</AFormItem>
		<AFormItem name="password">
			<AInputPassword
				v-model:value="model.password"
				size="large"
				placeholder="请输入密码" />
		</AFormItem>
		<AFormItem name="confirmPassword">
			<AInputPassword
				v-model:value="model.confirmPassword"
				size="large"
				placeholder="请再次输入密码" />
		</AFormItem>
		<ASpace direction="vertical" size="large" class="w-full">
			<AButton
				type="primary"
				block
				size="large"
				shape="round"
				:loading="authStore.loginLoading"
				@click="handleSubmit">
				确认
			</AButton>
			<AButton
				block
				size="large"
				shape="round"
				@click="updateLoginModule('pwd-login')">
				返回
			</AButton>
		</ASpace>
	</AForm>
</template>
