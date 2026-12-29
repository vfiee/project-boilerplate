import { ref } from 'vue'

export type LoginModuleKey =
  | 'pwd-login'
  | 'code-login'
  | 'register'
  | 'reset-pwd'

const __loginModule__ = ref<LoginModuleKey>('pwd-login')

export function useLoginModule() {
  function updateLoginModule(moduleKey: LoginModuleKey): void {
    __loginModule__.value = moduleKey
  }

  return {
    updateLoginModule,
    loginModule: __loginModule__
  }
}
