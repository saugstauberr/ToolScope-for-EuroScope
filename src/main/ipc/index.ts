import { BrowserWindow, ipcMain } from 'electron'
import { start } from '../auth/auth'
import * as token from '../auth/userToken'

/**
 * All IPC functions to communicate from backend to frontend
 */
export function initializeIPC(): void {
  titleBarIPC()

  ipcMain.handle('start-login', async () => {
    await start()
  })

  ipcMain.handle('reset-login', async () => {
    await token.clearStoredToken()
  })

  ipcMain.handle('request-saved-token', async () => {
    return await token.getStoredToken()
  })
}

export function sendToFrontend(channel: string, ...args: unknown[]): void {
  const windows = BrowserWindow.getAllWindows()
  windows.forEach((window) => {
    window.webContents.send(channel, ...args)
  })
}

function titleBarIPC(): void {
  ipcMain.on('window-minimize', (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    window?.minimize()
  })

  ipcMain.on('window-maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)

    if (win) {
      if (win.isMaximized()) {
        win.unmaximize()
      } else {
        win.maximize()
      }
    }
  })

  ipcMain.on('window-close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.close()
  })
}
