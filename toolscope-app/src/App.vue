<script setup lang="ts">
import { ref } from "vue";
import { getCurrentWindow } from "@tauri-apps/api/window";

const appWindow = getCurrentWindow();


async function minimizeWindow() {
    await appWindow.minimize();
}

async function maximizeWindow() {
    await appWindow.toggleMaximize();
}

async function closeWindow() {
    await appWindow.close();
}
</script>

<template>
  <div class="app">
    <header class="titlebar" data-tauri-drag-region>
        <div></div>
        <p class="title">ToolScope</p>
        <div class="box">
            <div class="minimize" @click="minimizeWindow"></div>
            <div class="maximize" @click="maximizeWindow"></div>
            <div class="close" @click="closeWindow"></div>
        </div>
    </header>
    
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.content {
  flex: 1;
  overflow: auto;
  margin: 1rem 1rem;
}

.titlebar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .title {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
    }
}

.box {
    display: flex;
}

.box div {
    position: relative;
    float: left;
    width: 30px;
    height: 30px;
}

.box div:before,
.box div:after {
    top: 30%;
    right: 30%;
    bottom: 30%;
    left: 30%;
    content: " ";
    position: absolute;
    border-color: #CCCCCC;
    border-style: solid;
    border-width: 0 0 2px 0;
}

.box .minimize:before {
    border-bottom-width: 2px;
}

.box .maximize:before {
    border-width: 1px 1px 2px 1px;
}

.box .close:before,
.box .close:after {
    bottom: 50%;
    top: 50%;
}

.box .close:before {
    transform: rotate(45deg);
}

.box .close:after {
    transform: rotate(-45deg);
}

.box div:hover {
    background-color: #CCCCCC;
}

.box .close:hover {
    background-color: #E04343;
}

.box div:hover:after,
.box div:hover:before {
    border-color: #333333;
}

.box .close:hover:after,
.box .close:hover:before {
    border-color: #FFFFFF;
}
</style>