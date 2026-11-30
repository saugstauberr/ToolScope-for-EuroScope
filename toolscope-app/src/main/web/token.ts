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


export async function saveToken(tokens: object) {
    if (!await safeStorage.isAsyncEncryptionAvailable()) {
        throw new Error('Secure storage is unavailable');
    }

    const encrypted = await safeStorage.encryptStringAsync(
        JSON.stringify(tokens)
    );

    fs.writeFileSync(USER_DATA_PATH, encrypted);
}