import vue from "@vitejs/plugin-vue"
import vueJsx from "@vitejs/plugin-vue-jsx"
import unocss from "unocss/vite"
import autoImport from "unplugin-auto-import/vite"
import { AntDesignVueResolver } from "unplugin-vue-components/resolvers"
import components from "unplugin-vue-components/vite"
import type { PluginOption } from "vite"
import setupProgress from "vite-plugin-progress"
import vueDevtools from "vite-plugin-vue-devtools"
import { setupHtmlPlugin } from "./html"
import unoConfig from "../../uno.config"

export const setupVitePlugins = (
	_viteEnv: Record<string, string>,
	buildTime: number,
	isProd = false
): PluginOption[] => {
	const plugins: PluginOption[] = [
		vue(),
		vueJsx(),
		unocss({
			...unoConfig,
			configFile: false
		}),
		autoImport({
			imports: ["vue", "vue-router", "pinia", "@vueuse/core"],
			dts: "src/typings/auto-imports.d.ts",
			vueTemplate: true
		}),
		components({
			dts: "src/typings/components.d.ts",
			types: [{ from: "vue-router", names: ["RouterLink", "RouterView"] }],
			resolvers: [AntDesignVueResolver({ importStyle: false })]
		}),
		setupProgress(),
		setupHtmlPlugin(buildTime)
	]
	if (!isProd) {
		plugins.push(vueDevtools())
	}
	return plugins
}
