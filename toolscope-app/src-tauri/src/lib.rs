/*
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

*/
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use hmac::{Hmac, KeyInit, Mac};
use sha2::{Digest, Sha256};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::State;
use tauri_plugin_deep_link::DeepLinkExt;
use tauri::Manager;

type HmacSha256 = Hmac<Sha256>;

const SECRET: &str = env!("AERONAV_SECRET");

struct PkceData {
    verifier: String,
    client_state: String,
}

struct PkceState(Mutex<Option<PkceData>>);

#[tauri::command]
fn build_login_url(state: State<PkceState>) -> Result<String, String> {
    let verifier = URL_SAFE_NO_PAD.encode(rand::random::<[u8; 32]>());
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let client_state = URL_SAFE_NO_PAD.encode(rand::random::<[u8; 16]>());

    *state.0.lock().unwrap() = Some(PkceData {
        verifier,
        client_state: client_state.clone(),
    });

    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_secs()
        .to_string();

    let request_uri = format!(
        "/pkce_db.php?response_type=code&client_id=ToolScope\
         &redirect_uri=toolscope%3A%2F%2Fcallback\
         &code_challenge={challenge}&client_state={client_state}"
    );

    let payload = format!("{timestamp}{request_uri}");
    let mut mac = HmacSha256::new_from_slice(SECRET.as_bytes()).map_err(|e| e.to_string())?;
    mac.update(payload.as_bytes());
    let signature = hex::encode(mac.finalize().into_bytes());

    Ok(format!(
        "https://users.aero-nav.com{request_uri}&x_app_name=ToolScope&x_app_key_number=1\
         &x_app_version={}&x_app_timestamp={timestamp}&x_app_signature={signature}",
        env!("CARGO_PKG_VERSION")
    ))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_opener::init())
        .manage(PkceState(Mutex::new(None)))
        .setup(|app| {
            #[cfg(any(windows, target_os = "linux"))]
            app.deep_link().register_all()?;

            app.deep_link().on_open_url(|event| {
                for url in event.urls() {
                    println!("Callback: {url}");
                }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![build_login_url])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
