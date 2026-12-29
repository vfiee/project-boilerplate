import {
  REG_CODE_SIX,
  REG_EMAIL,
  REG_PHONE,
  REG_PWD,
  REG_USER_NAME
} from '@/config'
import type { FormInstance } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { ref, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

export function useFormRules() {
  const patternRules: Record<
    'userName' | 'phone' | 'pwd' | 'code' | 'email',
    Rule
  > = {
    userName: {
      pattern: REG_USER_NAME,
      message: '用户名格式不正确',
      trigger: 'change'
    },
    phone: {
      pattern: REG_PHONE,
      message: '手机号格式不正确',
      trigger: 'change'
    },
    pwd: {
      pattern: REG_PWD,
      message: '密码格式不正确，6-18位字符，包含字母、数字、下划线',
      trigger: 'change'
    },
    code: {
      pattern: REG_CODE_SIX,
      message: '验证码格式不正确',
      trigger: 'change'
    },
    email: {
      pattern: REG_EMAIL,
      message: '邮箱格式不正确',
      trigger: 'change'
    }
  }

  const formRules: Record<
    'userName' | 'phone' | 'pwd' | 'code' | 'email',
    Rule[]
  > = {
    userName: [createRequiredRule('请输入用户名'), patternRules.userName],
    phone: [createRequiredRule('请输入手机号'), patternRules.phone],
    pwd: [createRequiredRule('请输入密码'), patternRules.pwd],
    code: [createRequiredRule('请输入验证码'), patternRules.code],
    email: [createRequiredRule('请输入邮箱'), patternRules.email]
  }

  const defaultRequiredRule = createRequiredRule('不能为空')

  function createRequiredRule(message: string): Rule {
    return {
      message,
      required: true
    }
  }

  /** create a rule for confirming the password */
  function createConfirmPwdRule(pwd: MaybeRefOrGetter<string>): Rule[] {
    const confirmPwdRule: Rule[] = [
      { required: true, message: '请输入确认密码' },
      {
        validator: (rule, value: string) => {
          if (value.trim() !== '' && value !== toValue(pwd)) {
            return Promise.reject(rule.message)
          }
          return Promise.resolve()
        },
        message: '两次输入密码不一致',
        trigger: 'change'
      }
    ]
    return confirmPwdRule
  }

  return {
    formRules,
    patternRules,
    defaultRequiredRule,
    createRequiredRule,
    createConfirmPwdRule
  }
}

export function useAntdForm() {
  const formRef = ref<FormInstance | null>(null)

  async function validate(): Promise<void> {
    await formRef.value?.validate()
  }

  function resetFields(): void {
    formRef.value?.resetFields()
  }

  return {
    formRef,
    validate,
    resetFields
  }
}
