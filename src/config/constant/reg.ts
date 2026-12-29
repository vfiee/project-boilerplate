export const REG_USER_NAME: RegExp = /^[\u4E00-\u9FA5a-zA-Z0-9_-]{4,16}$/

/** Phone reg */
export const REG_PHONE: RegExp =
	/^[1](([3][0-9])|([4][01456789])|([5][012356789])|([6][2567])|([7][0-8])|([8][0-9])|([9][012356789]))[0-9]{8}$/

/**
 * Password reg (aligned with identity-service passwordRuleSchema)
 *
 * 8-50 characters, containing lowercase, uppercase, number, and symbol
 */
export const REG_PWD: RegExp =
	/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,50}$/

/** Email reg */
export const REG_EMAIL: RegExp = /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/

/** Six digit code reg */
export const REG_CODE_SIX: RegExp = /^\d{6}$/

/** Four digit code reg */
export const REG_CODE_FOUR: RegExp = /^\d{4}$/

/** Url reg */
export const REG_URL: RegExp =
	/(((^https?:(?:\/\/)?)(?:[-;:&=+$,\w]+@)?[A-Za-z0-9.-]+(?::\d+)?|(?:www.|[-;:&=+$,\w]+@)[A-Za-z0-9.-]+)((?:\/[+~%/.\w-_]*)?\??(?:[-+=&;%@.\w_]*)#?(?:[\w]*))?)$/
