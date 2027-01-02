import { useEventListener } from "@vueuse/core"
import { Modal } from "ant-design-vue"
import { toValue } from "vue"
import type { MaybeRefOrGetter } from "vue"
import { onBeforeRouteLeave } from "vue-router"

/**
 * 表单未保存离开守卫：拦截路由切换与浏览器刷新/关闭
 */
export function useUnsavedGuard(
	isDirty: MaybeRefOrGetter<boolean>,
	message = "当前有未保存的更改，确认离开吗？"
) {
	useEventListener(window, "beforeunload", (event: BeforeUnloadEvent) => {
		if (!toValue(isDirty)) return
		event.preventDefault()
		event.returnValue = message
	})

	onBeforeRouteLeave(() => {
		if (!toValue(isDirty)) return true
		return new Promise<boolean>(resolve => {
			Modal.confirm({
				title: "提示",
				content: message,
				okText: "确认离开",
				cancelText: "继续编辑",
				onOk: () => resolve(true),
				onCancel: () => resolve(false)
			})
		})
	})
}
