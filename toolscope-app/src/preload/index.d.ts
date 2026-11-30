import { ElectronAPI } from '@electron-toolkit/preload'


interface API {
  auth: {
    onLoginSuccess: (callback: () => void) => () => void
  }
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}
