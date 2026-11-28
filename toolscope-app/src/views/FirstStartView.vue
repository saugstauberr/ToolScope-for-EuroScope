
<script setup lang="ts">
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ref } from "vue";

var message = ref("");

async function startLogin() {
  try {
    const url = await invoke<string>("build_login_url"); // TODO: Generate new SECRET before release
    message.value = "Browser will open for login. Please complete the login process in the browser.";
    await openUrl(url);
  } catch (e) {
    message.value = "Error: " + e;
  }
}
</script>



<template>
<div class="first-start">
  <img src="../assets/icon.png" alt="ToolScope Icon" width="100" height="100"/>
  <h1>Welcome to ToolScope!</h1>
    <p><b>It seems like this is your first time running the application.</b> <br>Before you can use ToolScope, you need to configure the application and login with your VATSIM/Navigraph credentials.</p>
    <p class="note">{{ message }}</p>
    <div class="buttons">
      <a @click="startLogin" class="button primary">Login via VATSIM/Navigraph</a>
      <a @click="startLogin" class="button secondary">Get help</a>
    </div>
    <p class="underline">Note: You don't need a paid Navigraph subscription to use ToolScope.</p>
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
