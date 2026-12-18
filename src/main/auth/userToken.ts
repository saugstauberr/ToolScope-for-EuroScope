import { safeStorage } from 'electron'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import { StoredToken, UserToken } from '../interfaces/token.interface'

const USER_DATA_PATH = path.join(app.getPath('userData'), 'auth.json')

export function readUserData(): void | null {
  try {
    const data = fs.readFileSync(USER_DATA_PATH, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    console.log('Error retrieving user data', error)
    return null
  }
}

export async function saveToken(token: UserToken): Promise<void> {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) {
    throw new Error('Secure storage is unavailable')
  }

  const now = Date.now()

  const tokenData: StoredToken = {
    ...token,
    created_at: now,
    expires_at: now + token.expires_in * 1000
  }

  const encrypted = await safeStorage.encryptStringAsync(JSON.stringify(tokenData))

  fs.writeFileSync(USER_DATA_PATH, encrypted)
}

export async function getStoredToken(): Promise<StoredToken | null> {
  try {
    const encrypted = fs.readFileSync(USER_DATA_PATH)

    const { result } = await safeStorage.decryptStringAsync(encrypted)

    return JSON.parse(result) as StoredToken
  } catch (error: unknown) {
    if (error instanceof Error && (error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null
    }

    console.error('Error retrieving token:', error)
    return null
  }
}

export async function clearStoredToken(): Promise<void> {
  try {
    fs.rmSync(USER_DATA_PATH, { recursive: false, force: true })
    console.log('Token cleared successfully.')
  } catch (error: unknown) {
    if (error instanceof Error && (error as NodeJS.ErrnoException).code === 'ENOENT') {
      return
    }
  }
}
