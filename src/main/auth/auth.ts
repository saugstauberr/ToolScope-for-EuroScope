import { randomBytes, createHash, createHmac } from 'crypto'
import { shell } from 'electron'
import { clearStoredToken, getStoredToken, saveToken } from './userToken'
import { sendToFrontend } from '../ipc'
import type { OAuthToken } from '../interfaces/oauth.interface'
import { StoredToken, UserToken } from '../interfaces/token.interface'

/**
 * Login Process:
 * 1. User clicks login button in the frontend
 * 2. startLogin() is called, which generates a code_verifier and client_state, then opens the browser to the AeroNav login page
 * 3. User logs in and authorizes the app, then AeroNav redirects to the deep link URL with the authorization code and client_state
 * 4. handleDeepLink() is called with the deep link URL, which verifies the client_state and exchanges the authorization code for an access token
 * 5. The access token is saved to local storage for future use
 */

// Global variable to let generateOAuth, startLogin and Callback function get these variables
let pendingLogin: OAuthToken | null = null

/**
 * Generate a code_verifier and client_state as well as a code challence for the server.
 * @returns Code verifier, code challence and client state
 */
export function generateOAuthCredentials(): OAuthToken {
  const oauthToken: OAuthToken = {
    code_verifier: randomBytes(48).toString('base64url'),
    code_challenge: '',
    client_state: randomBytes(32).toString('base64url')
  }
  oauthToken.code_challenge = createHash('sha256')
    .update(oauthToken.code_verifier)
    .digest('base64url')

  return oauthToken
}

/**
 * Starts the login sequence with aero-nav.com
 */
export async function start(): Promise<void> {
  console.log('Starting login process...')

  // First check if we have a valid token already stored, if so, we can skip the login process
  const tokenData: StoredToken | null = await getStoredToken()

  if (!tokenData) {
    console.log('No stored token found, starting login process...')
    await getCodeAndAwaitCallback()
    return
  }

  console.log('Stored token found, refreshing token...')
  await refreshToken()
  sendToFrontend('auth:login-success')
}

async function getCodeAndAwaitCallback(): Promise<void> {
  const secret = import.meta.env.MAIN_VITE_AERONAV_SECRET
  const appName = 'ToolScope'
  const appKeyNumber = import.meta.env.MAIN_VITE_AERONAV_KEY_NUMBER
  const appVersion = '1.0.0'
  const redirect_uri = encodeURIComponent('toolscope://callback')
  const timestamp = Math.floor(Date.now() / 1000).toString()

  const credentials: OAuthToken = generateOAuthCredentials()

  pendingLogin = credentials

  const requestUri =
    '/pkce_db.php?response_type=code' +
    '&client_id=' +
    appName +
    '&redirect_uri=' +
    redirect_uri +
    '&code_challenge=' +
    credentials.code_challenge +
    '&client_state=' +
    credentials.client_state

  const requestBody = ''
  const payloadToSign = timestamp + requestUri + requestBody

  const signature = createHmac('sha256', secret).update(payloadToSign).digest('hex')

  const finalUrl =
    'https://users.aero-nav.com' +
    requestUri +
    '&x_app_name=' +
    appName +
    '&x_app_key_number=' +
    appKeyNumber +
    '&x_app_version=' +
    appVersion +
    '&x_app_timestamp=' +
    timestamp +
    '&x_app_signature=' +
    signature

  // Open the URL in the default browser, then wait for the callback to be handled in handleDeepLink()
  console.log('Opening browser for login at:', finalUrl)
  await shell.openExternal(finalUrl)
}

/**
 * Handles the deep link callback from the OAuth flow
 * @param url The deep link URL/data received from the OAuth flow
 */
export async function handleDeepLink(url: string): Promise<void> {
  try {
    const callback = new URL(url)

    if (callback.protocol !== 'toolscope:' || callback.hostname !== 'callback') {
      throw new Error('Invalid callback URL')
    }

    const code = callback.searchParams.get('code')
    const state = callback.searchParams.get('client_state') ?? callback.searchParams.get('state')

    if (!pendingLogin) {
      throw new Error('No login attempt pending')
    }

    if (!state || state !== pendingLogin.client_state) {
      throw new Error('Invalid OAuth state')
    }

    if (!code) {
      throw new Error('Authorization code missing')
    }

    // If everything is okay, we can now exchange the code for an access token
    console.log('Authorization code received, exchanging for access token...')
    await getAndSaveToken(code, pendingLogin.code_verifier)
    pendingLogin = null
    sendToFrontend('auth:login-success')
  } catch (error) {
    pendingLogin = null
    throw new Error(`Token request failed: HTTP ${error}`, { cause: error })
  }
}

/**
 * Gets the access token from the server using the authorization code and code verifier
 * @param code Code from the OAuth flow
 * @param codeVerifier Code verifier generated at the beginning of the OAuth flow
 */
async function getAndSaveToken(code: string, codeVerifier: string): Promise<void> {
  const secret = import.meta.env.MAIN_VITE_AERONAV_SECRET
  const appName = 'ToolScope'
  const appKeyNumber = import.meta.env.MAIN_VITE_AERONAV_KEY_NUMBER
  const appVersion = '1.0.0'

  const timestamp = Math.floor(Date.now() / 1000).toString()
  const requestUri = '/pkce_db.php'

  const requestBody = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    code_verifier: codeVerifier
  }).toString()

  const payloadToSign = timestamp + requestUri + requestBody

  const signature = createHmac('sha256', secret).update(payloadToSign).digest('hex')

  const response = await fetch('https://users.aero-nav.com' + requestUri, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-App-Name': appName,
      'X-App-Key-Number': appKeyNumber,
      'X-App-Version': appVersion,
      'X-App-Timestamp': timestamp,
      'X-App-Signature': signature
    },
    body: requestBody
  })

  if (!response.ok) {
    throw new Error(`Token request failed: HTTP ${response.status}`)
  }

  // Save the tokens-response to safe local storage for later use

  try {
    const tokenData: UserToken = await response.json()
    console.log('Access token received, saving to local storage...')
    await saveToken(tokenData)
  } catch (error) {
    throw new Error(`Failed to save token: ${error}`, { cause: error })
  }
}

async function refreshToken(): Promise<void> {
  const tokenData = await getStoredToken()
  if (!tokenData) {
    throw new Error('No stored token found for refresh')
  }
  const secret = import.meta.env.MAIN_VITE_AERONAV_SECRET
  const timestamp = Math.floor(Date.now() / 1000).toString()
  const requestUri = '/pkce_db.php'
  const requestBody = 'grant_type=refresh_token&refresh_token=' + tokenData.refresh_token
  const payloadToSign = timestamp + requestUri + requestBody

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadToSign))
  const signatureArray = Array.from(new Uint8Array(signatureBuffer))
  const signature = signatureArray.map((b) => b.toString(16).padStart(2, '0')).join('')

  const response = await fetch('https://users.aero-nav.com' + requestUri, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-App-Name': 'ToolScope',
      'X-App-Key-Number': import.meta.env.MAIN_VITE_AERONAV_KEY_NUMBER,
      'X-App-Version': '1.0.0',
      'X-App-Timestamp': timestamp,
      'X-App-Signature': signature
    },
    body: requestBody
  })

  if (!response.ok) {
    // Remove the stored token if the refresh fails, as it may be invalid or expired
    console.log('Token refresh failed, clearing stored token...')
    await clearStoredToken()
    throw new Error(`Token refresh failed: HTTP ${response.status}`)
  }

  console.log('Token refreshed successfully, saving new token to local storage...')
  saveToken((await response.json()) as UserToken)
}
