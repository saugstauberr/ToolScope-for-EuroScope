import { BrowserWindow, ipcMain } from 'electron'
import { start } from '../auth/auth'

/**
 * All IPC functions to communicate from backend to frontend
 */
export function initializeIPC() {
  titleBarIPC()

  ipcMain.handle('start-login', async () => {
    await start()
  })
}

export function sendToFrontend(channel: string, ...args: any[]) {
  const windows = BrowserWindow.getAllWindows()
  windows.forEach((window) => {
    window.webContents.send(channel, ...args)
  })
}

function titleBarIPC() {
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
