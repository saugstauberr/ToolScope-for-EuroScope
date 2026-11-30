import { app, BrowserWindow, ipcMain } from 'electron'
import { resolve } from 'path'
import { handleDeepLink, startLogin } from './auth'

export function initializeAuth(): boolean {
  const gotTheLock = app.requestSingleInstanceLock()

  if (!gotTheLock) {
    app.quit()
    return false
  }

  // Protocol registrieren
  if (process.defaultApp) {
    app.setAsDefaultProtocolClient(
      'toolscope',
      process.execPath,
      [resolve(process.argv[1])]
    )
  } else {
    app.setAsDefaultProtocolClient('toolscope')
  }

  // Zweite Instanz / Deep Link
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

  // macOS Deep Links
  app.on('open-url', (event, url) => {
    event.preventDefault()
    handleDeepLink(url)
  })

  // Login IPC
  ipcMain.handle('start-login', async () => {
    return await startLogin()
  })

  return true
}

export function handleStartupDeepLink(): void {
  if (process.platform !== 'darwin') {
    const url = process.argv.find(arg =>
      arg.startsWith('toolscope://')
    )

    if (url) handleDeepLink(url)
  }
}