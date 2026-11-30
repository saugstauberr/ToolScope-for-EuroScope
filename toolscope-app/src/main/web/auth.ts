import { randomBytes, createHash, createHmac } from 'crypto'
import {shell, app} from 'electron'
import { getStoredToken, saveToken } from './token';
import { sendToFrontend } from '../ipc';

interface LoginResult {
    success: boolean;
    error?: string;
}

// Global variable to let generateOAuth, startLogin and Callback function get these variables
let pendingLogin: {
    code_verifier: string;
    client_state: string;
} | null = null;

/**
 * Generate a code_verifier and client_state as well as a code challence for the server.
 * @returns Code verifier, code challence and client state
 */
export function generateOAuthCredentials() {
  const code_verifier = randomBytes(48).toString('base64url')

  const code_challenge = createHash('sha256')
    .update(code_verifier)
    .digest('base64url')

  const client_state = randomBytes(32).toString('base64url')

  return {
    code_verifier,
    code_challenge,
    client_state
  }
}

/**
 * Starts the login sequence with aero-nav.com
 * @returns Login successful or error message
 */
export async function startLogin() {

    // First check if we have a valid token already stored, if so, we can skip the login process
    const tokenData = await getStoredToken();

    if (!tokenData || Date.now() >= tokenData.expires_at) {
      getCodeAwaitCallback();
    }

   
}

async function getCodeAwaitCallback() {
   const secret = import.meta.env.MAIN_VITE_AERONAV_SECRET;
    const appName = 'ToolScope';
    const appKeyNumber = '1';
    const appVersion = '1.0.0';
    const redirect_uri = encodeURIComponent('toolscope://callback');
    const timestamp = Math.floor(Date.now() / 1000).toString();

    const credentials  = generateOAuthCredentials();

    pendingLogin = {
        code_verifier: credentials.code_verifier,
        client_state: credentials.client_state
    }

    const requestUri = '/pkce_db.php?response_type=code'
        + '&client_id=' + appName
        + '&redirect_uri=' + redirect_uri
        + '&code_challenge=' + credentials.code_challenge
        + '&client_state=' + credentials.client_state;

    const requestBody = '';
    const payloadToSign = timestamp + requestUri + requestBody;


    const signature = createHmac('sha256', secret)
    .update(payloadToSign)
    .digest('hex');

    const finalUrl = 'https://users.aero-nav.com' + requestUri
        + '&x_app_name=' + appName
        + '&x_app_key_number=' + appKeyNumber
        + '&x_app_version=' + appVersion
        + '&x_app_timestamp=' + timestamp
        + '&x_app_signature=' + signature;


    // Open the URL in the default browser, then wait for the callback to be handled in handleDeepLink()
    await shell.openExternal(finalUrl);
}

/**
 * Handles the deep link callback from the OAuth flow
 * @param url The deep link URL/data received from the OAuth flow
 */
export async function handleDeepLink(url: string) {
  try {
    const callback = new URL(url)

    if (
      callback.protocol !== 'toolscope:' ||
      callback.hostname !== 'callback'
    ) {
      throw new Error('Invalid callback URL')
    }

    const code = callback.searchParams.get('code')
    const state = callback.searchParams.get('client_state')
      ?? callback.searchParams.get('state')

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
    await getAndSaveTokens(code, pendingLogin.code_verifier);
    pendingLogin = null

  } catch (error) {
    pendingLogin = null
    throw new Error(`Token request failed: HTTP ${error}`)
  }
}

/**
 * Gets the access token from the server using the authorization code and code verifier
 * @param code Code from the OAuth flow
 * @param codeVerifier Code verifier generated at the beginning of the OAuth flow
 */
async function getAndSaveTokens(code: string, codeVerifier: string) {
  const secret = import.meta.env.MAIN_VITE_AERONAV_SECRET
  const appName = 'ToolScope'
  const appKeyNumber = '1'
  const appVersion = '1.0.0'

  const timestamp = Math.floor(Date.now() / 1000).toString()
  const requestUri = '/pkce_db.php'

  const requestBody = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    code_verifier: codeVerifier
  }).toString()

  const payloadToSign = timestamp + requestUri + requestBody

  const signature = createHmac('sha256', secret)
    .update(payloadToSign)
    .digest('hex')

  const response = await fetch(
    'https://users.aero-nav.com' + requestUri,
    {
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
    }
  )

  if (!response.ok) {
    throw new Error(`Token request failed: HTTP ${response.status}`)
  }

  // Save the tokens-response to safe local storage for later use

  try {
    await saveToken(await response.json());
  } catch (error) {
    throw new Error(`Failed to save token: ${error}`)
  }

  sendToFrontend('auth:login-success');
}

async function refreshTokens() {

}