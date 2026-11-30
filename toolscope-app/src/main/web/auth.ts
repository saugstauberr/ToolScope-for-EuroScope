import { randomBytes, createHash, createHmac } from 'crypto'
import {shell, app} from 'electron'

interface LoginResult {
    success: boolean;
    error?: string;
}

// Global variable to let generateOAuth, startLogin and Callback function get these variables
let pendingLogin: {
    code_verifier: string;
    client_state: string;
} | null = null;

export async function handleDeepLink(url: string): Promise<LoginResult> {
    try {
        const callback = new URL(url);

        if (callback.protocol !== 'toolscope:' ||
            callback.hostname !== 'callback') {
            throw new Error('Invalid callback URL');
        }

        const code = callback.searchParams.get('code');
        const state = callback.searchParams.get('client_state')
            ?? callback.searchParams.get('state');

        if (!pendingLogin) {
            throw new Error('No login attempt pending');
        }

        if (!state || state !== pendingLogin.client_state) {
            throw new Error('Invalid OAuth state');
        }

        if (!code) {
            throw new Error('Authorization code missing');
        }

        const code_verifier = pendingLogin.code_verifier;

        // TODO: Exchange code + code_verifier for access token

        pendingLogin = null;

        return { success: true };

    } catch (error) {
        pendingLogin = null;

        return {
            success: false,
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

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
export async function startLogin(): Promise<LoginResult> {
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

    await shell.openExternal(finalUrl);
    return { success: true };
}