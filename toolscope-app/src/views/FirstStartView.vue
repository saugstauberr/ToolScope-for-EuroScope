<script setup lang="ts">
import { ref } from "vue";
import { getCurrentWindow } from "@tauri-apps/api/window";

const appWindow = getCurrentWindow();


async function startLogin() {
    
}

</script>



<template>
<div class="first-start">
  <img src="../assets/icon.png" alt="ToolScope Icon" width="100" height="100"/>
  <h1>Welcome to ToolScope!</h1>
  <h3>It seems like this is your first time running the application.</h3>
    <p>Before you can use ToolScope, you need to configure the application and login with your VATSIM/Navigraph credentials.</p>
    <p class="note">Note: You don't need a paid Navigraph subscription to use ToolScope.</p>
    <a @click="startLogin" class="button-primary">Login via VATSIM/Navigraph</a>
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
</style>
