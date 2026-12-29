import { STORAGE_USERINFO_KEY } from '@/config'
import router from '@/router'
import { getStorage } from '@/utils'
import { get, merge } from 'lodash-es'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface UserInfo {
  token?: string
  roles?: string[]
  userName?: string
  [key: string]: unknown
}

export const useAuthStore = defineStore('auth', () => {
  const loginLoading = ref(false)
  const userInfo = ref<UserInfo | undefined>(
    getStorage<UserInfo>(STORAGE_USERINFO_KEY) || {
      token: '123',
      roles: []
    }
  )

  // getters
  const roles = computed<string[]>(() => get(userInfo.value, 'roles', []))
  const isLogin = computed<boolean>(() => Boolean(get(userInfo.value, 'token')))
  const useHeaders = computed(() => {
    return {
      token: isLogin.value ? `Bearer ${userInfo.value?.token ?? ''}` : ''
    }
  })

  const update = (updateUserinfo: Partial<UserInfo>): void => {
    userInfo.value = merge({}, userInfo.value, updateUserinfo)
  }

  const remove = (): void => {
    userInfo.value = undefined
  }

  const logout = (): void => {
    remove()
    router.replace('/login')
  }

  return {
    loginLoading,
    userInfo,
    roles,
    isLogin,
    useHeaders,
    update,
    remove,
    logout
  }
})
