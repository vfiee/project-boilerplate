<script setup lang="ts">
import { useAntdForm, useFormRules } from "@/hooks"
import { useAuthStore } from "@/stores"
import { computed, reactive } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useLoginModule } from "../share"

defineOptions({
	name: "PwdLogin"
})

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const { formRef, validate } = useAntdForm()
const { updateLoginModule } = useLoginModule()

const model = reactive({
	email: "",
	password: ""
})

const rules = computed(() => {
	const { formRules, createRequiredRule } = useFormRules()

	return {
		email: formRules.email,
		password: [createRequiredRule("请输入密码")]
	}
})

async function handleSubmit() {
	await validate()
	await authStore.login({
		email: model.email.trim(),
		password: model.password
	})
	window.$message?.success("登录成功")
	const redirect =
		typeof route.query.redirect === "string" ? route.query.redirect : "/index"
	await router.replace(redirect)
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
		<AFormItem name="password">
			<AInputPassword
				v-model:value="model.password"
				size="large"
				placeholder="请输入密码" />
		</AFormItem>
		<ASpace direction="vertical" size="large" class="w-full">
			<div class="flex-y-center justify-between">
				<ACheckbox>记住密码</ACheckbox>
				<AButton type="text" @click="updateLoginModule('reset-pwd')">
					重置密码
				</AButton>
			</div>
			<AButton
				type="primary"
				block
				size="large"
				shape="round"
				:loading="authStore.loginLoading"
				@click="handleSubmit">
				确认
			</AButton>
			<div class="flex-y-center justify-between">
				<AButton
					class="h-34px flex-1"
					block
					@click="updateLoginModule('code-login')">
					验证码登录
				</AButton>
				<div class="w-12px"></div>
				<AButton
					class="h-34px flex-1"
					block
					@click="updateLoginModule('register')">
					注册
				</AButton>
			</div>
		</ASpace>
	</AForm>
</template>
