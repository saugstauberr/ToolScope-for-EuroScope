// STEP 1: AUTHORIZATION ENDPOINT (GET)

    (async () => {
        const secret = 'HZqWH8G2hgwKCoxQFzyrDybingiQ';
        const appName = 'ToolScope';
        const appKeyNumber = '1';
        const appVersion = '1.0.0';
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const requestUri = '/pkce_db.php&response_type=code&client_id=test-client&redirect_uri=https%3A%2F%2Flocalhost%2Fcallback&code_challenge=2k7DNYoQybCHLrh3lTzHsHr19NdeTBywWXy79B5dvjU';
        const requestBody = ''; // GET requests have no body
        const payloadToSign = timestamp + requestUri + requestBody;

        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadToSign));
        const signature = Array.from(new Uint8Array(signatureBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

        const finalUrl = `https://users.aero-nav.com${requestUri}&x_app_name=${appName}&x_app_key_number=${appKeyNumber}&x_app_version=${appVersion}&x_app_timestamp=${timestamp}&x_app_signature=${signature}`;
        console.log("Open this URL in your browser:", finalUrl);
    })();

und

    // Example 2: Exchange Authorization Code for Tokens
    (async () => {
        const secret = 'HZqWH8G2hgwKCoxQFzyrDybingiQ';
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const requestUri = '/pkce_db.php';
        const requestBody = 'grant_type=authorization_code&code=jo_HUWuFEMsTqWgRA-N9r_uRle70e6RV5OHZdni5OTU&code_verifier=abcdef123456';
        const payloadToSign = timestamp + requestUri + requestBody;

        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey(
            'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
        );
        const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadToSign));
        const signatureArray = Array.from(new Uint8Array(signatureBuffer));
        const signature = signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');

        fetch('https://users.aero-nav.com' + requestUri, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-App-Name': 'AeroNavDesktop',
                'X-App-Key-Number': '1',
                'X-App-Version': '1.0.0',
                'X-App-Timestamp': timestamp,
                'X-App-Signature': signature
            },
            body: requestBody
        }).then(r => r.json()).then(console.log);
    })();

und 

    // Example 3: Use Refresh Token to get a new Access Token
    (async () => {
        const secret = 'HZqWH8G2hgwKCoxQFzyrDybingiQ';
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const requestUri = '/pkce_db.php';
        const requestBody = 'grant_type=refresh_token&refresh_token=YOUR_REFRESH_TOKEN_HERE';
        const payloadToSign = timestamp + requestUri + requestBody;

        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey(
            'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
        );
        const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadToSign));
        const signatureArray = Array.from(new Uint8Array(signatureBuffer));
        const signature = signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');

        fetch('https://users.aero-nav.com' + requestUri, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-App-Name': 'AeroNavDesktop',
                'X-App-Key-Number': '1',
                'X-App-Version': '1.0.0',
                'X-App-Timestamp': timestamp,
                'X-App-Signature': signature
            },
            body: requestBody
        }).then(r => r.json()).then(console.log);
    })();