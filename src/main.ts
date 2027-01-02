import "virtual:uno.css"
import { createApp } from "vue"
import App from "./App.vue"
import {
	setupAppUpdate,
	setupDayjs,
	setupLoading,
	setupNProgress
} from "./plugins"
import { setupRouter } from "./router"
import { setupStore } from "./stores"

async function setupApp() {
	setupLoading()
	setupNProgress()
	setupDayjs()
	const app = createApp(App)
	app.config.errorHandler = (err, _instance, info) => {
		console.error(`[Vue Error] ${info}:`, err)
	}
	window.addEventListener("unhandledrejection", event => {
		console.error("[Unhandled Rejection]:", event.reason)
	})
	setupStore(app)
	await setupRouter(app)
	setupAppUpdate()
	app.mount("#app")
}

setupApp()
