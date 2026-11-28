<script setup lang="ts">
import { startLogin as beginLogin, listenForCallback } from "../auth";
import { onMounted, onUnmounted, ref } from "vue";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useRouter } from "vue-router";

const router = useRouter();
const message = ref("");
let unlisten: (() => void) | undefined;

onMounted(async () => {
  unlisten = await listenForCallback( // TODO: Check for refresh token, if present and valid, skip login and go to HomeView
    (code, _verifier) => {
      message.value = code;
      router.push('/HomeView');
    },
    (err) => {
      message.value = "Error: " + err;
    }
  );
});

onUnmounted(() => unlisten?.());

async function login() {
  message.value = "";
  try {
    await beginLogin();
  } catch (e) {
    message.value = "Error: " + e;
  }
}

function help() {
  const url = "https://github.com/saugstauberr/ToolScope-for-EuroScope/issues";
  openUrl(url);
}
</script>



<template>
<div class="first-start">
  <img src="../assets/icon.png" alt="ToolScope Icon" width="100" height="100"/>
  <h1>Welcome to ToolScope!</h1>
    <p><b>It seems like this is your first time running the application.</b> <br>Before you can use ToolScope, you need to configure the application and login at aero-nav.com. For this you'll need your VATSIM and Navigraph credentials.</p>
    <p class="note">{{ message }}</p>
    <div class="buttons">
      <a @click="login" class="button primary">Login via VATSIM/Navigraph</a>
      <a @click="help" class="button secondary">Get help</a>
    </div>
    <p class="underline">Note: You don't need a paid Navigraph subscription to use ToolScope or aero-nav.com.</p>
</div>
</template>

<style scoped>
.first-start {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
}

.note {
  font-style: italic;
  color: #888;
}

.buttons {
  display: flex;
}

.underline {
  font-size: 0.8rem;
  color: #555;
}
</style>
