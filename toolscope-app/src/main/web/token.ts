import { safeStorage } from 'electron'
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

const USER_DATA_PATH = path.join(app.getPath("userData"), 'auth.json');

export function readUserData() {
    try {
        const data = fs.readFileSync(USER_DATA_PATH, 'utf-8');
        return JSON.parse(data);
    } catch(error) {
        console.log('Error retrieving user data', error);  
        // you may want to propagate the error, up to you
        return null;
    }
}


export async function saveToken(tokens: any) {
    if (!await safeStorage.isAsyncEncryptionAvailable()) {
        throw new Error('Secure storage is unavailable');
    }

    const now = Date.now();

    const tokenData = {
        ...tokens,
        created_at: now,
        expires_at: now + (tokens.expires_in * 1000)
    };

    const encrypted = await safeStorage.encryptStringAsync(
        JSON.stringify(tokenData)
    );

    fs.writeFileSync(USER_DATA_PATH, encrypted);
}

export async function getStoredToken() {
    try {
        const encrypted = fs.readFileSync(USER_DATA_PATH);

        const { result } = await safeStorage.decryptStringAsync(encrypted);

        return JSON.parse(result);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            return null;
        }

        console.error('Error retrieving token:', error);
        return null;
    }
}