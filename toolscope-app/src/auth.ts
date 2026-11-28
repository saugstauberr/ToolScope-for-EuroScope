import { openUrl } from "@tauri-apps/plugin-opener";
import { getVersion } from "@tauri-apps/api/app";
import { onOpenUrl } from "@tauri-apps/plugin-deep-link";

const SECRET = import.meta.env.VITE_AERONAV_SECRET;
const APP_NAME = "ToolScope";
const KEY_NUMBER = "1";

let pending: { verifier: string; state: string } | null = null;

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const randomB64url = (n: number) => b64url(crypto.getRandomValues(new Uint8Array(n)));

async function sign(payload: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function startLogin() {
  const verifier = randomB64url(32);
  const challenge = b64url(new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
  ));
  const state = randomB64url(16);
  pending = { verifier, state };

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const requestUri =
    "/pkce_db.php?response_type=code" +
    `&client_id=${APP_NAME}` +
    `&redirect_uri=${encodeURIComponent("toolscope://callback")}` +
    `&code_challenge=${challenge}` +
    `&client_state=${state}`;

  const signature = await sign(timestamp + requestUri);
  const version = await getVersion();

  await openUrl(
    `https://users.aero-nav.com${requestUri}` +
    `&x_app_name=${APP_NAME}&x_app_key_number=${KEY_NUMBER}` +
    `&x_app_version=${version}&x_app_timestamp=${timestamp}&x_app_signature=${signature}`
  );
}

export async function listenForCallback(
  onCode: (code: string, verifier: string) => void,
  onError: (message: string) => void
) {
  return onOpenUrl((urls) => {
    for (const raw of urls) {
      let url: URL;
      try {
        url = new URL(raw);
      } catch {
        onError("Ungültige Callback-URL.");
        continue;
      }

      // Fehler vom Server (OAuth liefert error / error_description)
      const serverError = url.searchParams.get("error");
      if (serverError) {
        const desc = url.searchParams.get("error_description");
        onError(`server error: ${serverError}${desc ? " (" + desc + ")" : ""}`);
        pending = null;
        continue;
      }

      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");

      if (!pending) {
        onError("No login pending, callback ignored.");
      } else if (!code) {
        onError("Callback contains no code.");
      } else if (state !== pending.state) {
        onError("State does not match, callback ignored.");
      } else {
        const { verifier } = pending;
        pending = null;
        onCode(code, verifier);
      }
    }
  });
}