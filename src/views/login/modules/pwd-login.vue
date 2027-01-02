<script setup lang="ts">
import { useAntdForm, useFormRules } from "@/hooks"
import { useAuthStore } from "@/stores"
import { sanitizeRedirect } from "@/utils"
import { Icon } from "@iconify/vue"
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
	try {
		await validate()
	} catch {
		return
	}

	try {
		await authStore.login({
			email: model.email.trim(),
			password: model.password
		})
		window.$message?.success("登录成功")
		const redirect = sanitizeRedirect(route.query.redirect, "/index")
		await router.replace(redirect)
	} catch {
		// Error toast is handled by the axios response interceptor
	}
}

function handleSocialLogin(provider: "Apple" | "Google") {
	window.$message?.info(`${provider} 登录接口暂未开放，请使用邮箱密码登录`)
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
			<AButton class="h-34px" block @click="updateLoginModule('register')">
				注册
			</AButton>
			<ADivider class="my-0 text-12px">其他登录方式</ADivider>
			<div class="flex-y-center justify-center gap-12px">
				<AButton
					class="flex-1 flex-center gap-6px"
					@click="handleSocialLogin('Apple')">
					<Icon icon="mdi:apple" class="text-18px" />
					Apple 登录
				</AButton>
				<AButton
					class="flex-1 flex-center gap-6px"
					@click="handleSocialLogin('Google')">
					<Icon icon="mdi:google" class="text-18px" />
					Google 登录
				</AButton>
			</div>
		</ASpace>
	</AForm>
</template>
