import { app, BrowserWindow } from 'electron'
import { resolve } from 'path'
import { handleDeepLink } from './web/auth'

export function initializeDeepLink(): boolean {

  // Single Instance Lock
  const gotTheLock = app.requestSingleInstanceLock()

  if (!gotTheLock) {
    app.quit()
    return false
  }

  // Protocol Registration
  if (process.defaultApp) {
    app.setAsDefaultProtocolClient(
      'toolscope',
      process.execPath,
      [resolve(process.argv[1])]
    )
  } else {
    app.setAsDefaultProtocolClient('toolscope')
  }

  // Windows: Second Instance
  app.on('second-instance', (_event, commandLine) => {
    const url = commandLine.find(arg =>
      arg.startsWith('toolscope://')
    )

    if (url) handleDeepLink(url)

    const win = BrowserWindow.getAllWindows()[0]

    if (win) {
      if (win.isMinimized()) win.restore()
      win.show()
      win.focus()
    }
  })

  // Initial Deep Link (Windows/Linux)
  if (process.platform !== 'darwin') {
    const url = process.argv.find(arg =>
      arg.startsWith('toolscope://')
    )

    if (url) handleDeepLink(url)
  }

  // macOS: Deep Link
  app.on('open-url', (event, url) => {
    event.preventDefault()
    handleDeepLink(url)
  })

  return true
}