<script setup lang="ts">
import { useAntdForm, useFormRules } from "@/hooks"
import {
	confirmResetPassword,
	getResetPassword,
	requestResetPassword,
	verifyResetPassword
} from "@/services/modules/auth"
import type { ResetPasswordResponseDto } from "@/services/modules/auth/types"
import dayjs from "dayjs"
import { computed, onMounted, reactive, ref } from "vue"
import { useRoute } from "vue-router"
import { useLoginModule } from "../share"

defineOptions({
	name: "ResetPwd"
})

const route = useRoute()
const { updateLoginModule } = useLoginModule()
const { formRef, validate } = useAntdForm()

const currentStep = ref(0)
const submitting = ref(false)
const verifyingToken = ref(false)
const resetError = ref("")
const resetInfo = ref<ResetPasswordResponseDto | null>(null)

const model = reactive({
	email: "",
	otp: "",
	newPassword: "",
	confirmPassword: ""
})

const rules = computed(() => {
	const { formRules, createConfirmPwdRule, createRequiredRule } = useFormRules()

	return {
		email: formRules.email,
		otp: [createRequiredRule("请输入邮箱中的验证码")],
		newPassword: formRules.pwd,
		confirmPassword: createConfirmPwdRule(() => model.newPassword)
	}
})

const expiredTimeText = computed(() => {
	if (!resetInfo.value?.expiredDate) return ""
	const parsed = dayjs(resetInfo.value.expiredDate)
	return parsed.isValid()
		? parsed.format("YYYY-MM-DD HH:mm:ss")
		: resetInfo.value.expiredDate
})

const steps = [
	{ title: "请求验证" },
	{ title: "确认信息" },
	{ title: "校验 OTP" },
	{ title: "设置密码" }
]

async function fetchResetInfo(token: string) {
	verifyingToken.value = true
	resetError.value = ""
	try {
		const data = await getResetPassword(token)
		resetInfo.value = data
		currentStep.value = 1
	} catch {
		resetError.value = "重置链接无效或已过期，请重新发起申请"
		currentStep.value = 0
	} finally {
		verifyingToken.value = false
	}
}

onMounted(() => {
	const queryToken =
		typeof route.query.token === "string" ? route.query.token.trim() : ""
	if (queryToken) {
		void fetchResetInfo(queryToken)
	}
})

async function handleRequestOtp() {
	try {
		await validate()
	} catch {
		return
	}

	submitting.value = true
	resetError.value = ""
	try {
		const data = await requestResetPassword({ email: model.email.trim() })
		resetInfo.value = data
		currentStep.value = 1
		window.$message?.success("重置验证码已发送，请查收邮箱")
	} catch {
		// Error toast is handled by the axios response interceptor
	} finally {
		submitting.value = false
	}
}

async function handleConfirmInfo() {
	if (!resetInfo.value?.token) {
		resetError.value = "未找到重置令牌，请重新申请"
		currentStep.value = 0
		return
	}
	submitting.value = true
	resetError.value = ""
	try {
		resetInfo.value = await getResetPassword(resetInfo.value.token)
		currentStep.value = 2
	} catch {
		resetError.value = "重置令牌无效或已过期，请重新申请"
	} finally {
		submitting.value = false
	}
}

async function handleVerifyOtp() {
	if (!resetInfo.value?.token) {
		currentStep.value = 0
		return
	}
	try {
		await validate()
	} catch {
		return
	}

	submitting.value = true
	resetError.value = ""
	try {
		await verifyResetPassword(resetInfo.value.token, { otp: model.otp.trim() })
		currentStep.value = 3
		window.$message?.success("验证码校验通过，请设置新密码")
	} catch {
		resetError.value = "验证码无效或已过期，请核对后重试"
	} finally {
		submitting.value = false
	}
}

async function handleResetPassword() {
	if (!resetInfo.value?.token) {
		currentStep.value = 0
		return
	}
	try {
		await validate()
	} catch {
		return
	}

	submitting.value = true
	resetError.value = ""
	try {
		await confirmResetPassword(resetInfo.value.token, {
			newPassword: model.newPassword
		})
		window.$message?.success("密码重置成功，请使用新密码登录")
		updateLoginModule("pwd-login")
	} catch {
		// Error toast is handled by the axios response interceptor
	} finally {
		submitting.value = false
	}
}

function handleRestart() {
	resetInfo.value = null
	resetError.value = ""
	model.otp = ""
	model.newPassword = ""
	model.confirmPassword = ""
	currentStep.value = 0
}
</script>

<template>
	<div class="flex flex-col gap-16px">
		<ASteps :current="currentStep" size="small" :items="steps" />

		<AAlert
			v-if="resetError"
			type="error"
			:message="resetError"
			show-icon
			closable
			@close="resetError = ''" />

		<ASpin :spinning="verifyingToken">
			<!-- Step 0: Request OTP -->
			<AForm
				v-if="currentStep === 0"
				ref="formRef"
				:model="model"
				:rules="rules"
				@keyup.enter="handleRequestOtp">
				<AFormItem name="email">
					<AInput
						v-model:value="model.email"
						size="large"
						placeholder="请输入注册邮箱" />
				</AFormItem>
				<ASpace direction="vertical" size="middle" class="w-full">
					<AButton
						type="primary"
						block
						size="large"
						shape="round"
						:loading="submitting"
						@click="handleRequestOtp">
						发送验证码
					</AButton>
					<AButton
						block
						size="large"
						shape="round"
						@click="updateLoginModule('pwd-login')">
						返回登录
					</AButton>
				</ASpace>
			</AForm>

			<!-- Step 1: Confirm reset info -->
			<div v-else-if="currentStep === 1" class="flex flex-col gap-16px">
				<ADescriptions :column="1" size="small" bordered>
					<ADescriptionsItem label="接收邮箱">
						{{ resetInfo?.to || model.email }}
					</ADescriptionsItem>
					<ADescriptionsItem label="过期时间">
						{{ expiredTimeText }}
					</ADescriptionsItem>
				</ADescriptions>
				<ASpace direction="vertical" size="middle" class="w-full">
					<AButton
						type="primary"
						block
						size="large"
						shape="round"
						:loading="submitting"
						@click="handleConfirmInfo">
						继续校验 OTP
					</AButton>
					<AButton block size="large" shape="round" @click="handleRestart">
						重新申请
					</AButton>
				</ASpace>
			</div>

			<!-- Step 2: Verify OTP -->
			<AForm
				v-else-if="currentStep === 2"
				ref="formRef"
				:model="model"
				:rules="rules"
				@keyup.enter="handleVerifyOtp">
				<AFormItem name="otp">
					<AInput
						v-model:value="model.otp"
						size="large"
						placeholder="请输入邮箱收到的 OTP 验证码" />
				</AFormItem>
				<ASpace direction="vertical" size="middle" class="w-full">
					<AButton
						type="primary"
						block
						size="large"
						shape="round"
						:loading="submitting"
						@click="handleVerifyOtp">
						验证 OTP
					</AButton>
					<AButton block size="large" shape="round" @click="handleRestart">
						重新申请
					</AButton>
				</ASpace>
			</AForm>

			<!-- Step 3: Set new password -->
			<AForm
				v-else
				ref="formRef"
				:model="model"
				:rules="rules"
				@keyup.enter="handleResetPassword">
				<AFormItem name="newPassword">
					<AInputPassword
						v-model:value="model.newPassword"
						size="large"
						placeholder="请输入新密码" />
				</AFormItem>
				<AFormItem name="confirmPassword">
					<AInputPassword
						v-model:value="model.confirmPassword"
						size="large"
						placeholder="请再次输入新密码" />
				</AFormItem>
				<ASpace direction="vertical" size="middle" class="w-full">
					<AButton
						type="primary"
						block
						size="large"
						shape="round"
						:loading="submitting"
						@click="handleResetPassword">
						确认重置密码
					</AButton>
					<AButton
						block
						size="large"
						shape="round"
						@click="updateLoginModule('pwd-login')">
						返回登录
					</AButton>
				</ASpace>
			</AForm>
		</ASpin>
	</div>
</template>

<style scoped></style>
