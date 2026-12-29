import type { Plugin } from 'vite'

export const setupHtmlPlugin = (buildTime: number): Plugin => {
  return {
    name: 'html-plugin',
    apply: 'build',
    transformIndexHtml(html: string) {
      return html.replace(
        '<head>',
        `<head>\n\t<meta name="buildTime" content="${buildTime}" />`
      )
    }
  }
}
