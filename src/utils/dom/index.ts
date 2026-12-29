export const updateRootThemeColor = (color: string): void => {
  const root = document.querySelector<HTMLElement>(':root')
  root?.style.setProperty('--primary-color', color)
}

export function isWechatBrowser(): boolean {
  const ua = navigator.userAgent.toLowerCase()

  const isWXWork = ua.match(/wxwork/i)?.[0] === 'wxwork'

  return !isWXWork && ua.match(/MicroMessenger/i)?.[0] === 'micromessenger'
}

export function setDocumentTitle(title?: string): void {
  if (!title) return
  const body = document.body
  document.title = title
  if (!isWechatBrowser()) return
  const iframe = document.createElement('iframe')
  iframe.setAttribute('style', 'display:none;width:0px;height:0px')
  iframe.setAttribute('src', '/logo.ico')
  body.appendChild(iframe)
  const fn = () => {
    setTimeout(() => {
      iframe.removeEventListener('load', fn)
      body.removeChild(iframe)
    }, 0)
  }
  iframe.addEventListener('load', fn)
}
