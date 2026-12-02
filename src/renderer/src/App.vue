<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

import packageJson from '../../../package.json'

const version = packageJson.version
const router = useRouter()

/*function minimizeWindow(): void {
  window.electron.ipcRenderer.send('window-minimize')
}

function maximizeWindow(): void {
  window.electron.ipcRenderer.send('window-maximize')
}

function closeWindow(): void {
  window.electron.ipcRenderer.send('window-close')
}*/

onMounted(async () => {
  router.replace('/login')
})
</script>

<template>
  <div class="app">
    <header class="titlebar">
      <div></div>
      <p class="title">ToolScope</p>
      <div class="box">
        <!--<div class="minimize" @click="minimizeWindow"></div>
        <div class="maximize" @click="maximizeWindow"></div>
        <div class="close" @click="closeWindow"></div>-->
      </div>
    </header>

    <main class="content">
      <RouterView />
    </main>
    <footer>
      <div class="info" tabindex="0" :aria-label="`ToolScope v${version}`">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="11" x2="12" y2="17" />
          <circle cx="12" cy="7.5" r="0.5" fill="currentColor" />
        </svg>
        <span class="tooltip">ToolScope v{{ version }}</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 0.5rem;
}

.content {
  flex: 1;
  overflow: auto;
  overflow-x: hidden;
  overflow-y: hidden;
  margin: 0rem 0.5rem;
}

.titlebar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 30px;
  .title {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
  }
  -webkit-app-region: drag;
}

.box {
  display: flex;
  gap: 0;
  -webkit-app-region: no-drag;
}

.box div {
  position: relative;
  float: left;
  width: 30px;
  height: 30px;
  transition: all 0.15s;
}

.box div:before,
.box div:after {
  top: 30%;
  right: 30%;
  bottom: 30%;
  left: 30%;
  content: ' ';
  position: absolute;
  border-color: #cccccc;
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
  background-color: #cccccc;
  transition: all 0.15s;
}

.box .close:hover {
  background-color: #e04343;
}

.box div:hover:after,
.box div:hover:before {
  border-color: #333333;
}

.box .close:hover:after,
.box .close:hover:before {
  border-color: #ffffff;
}

footer {
  display: flex;
  justify-content: flex-end;
  padding: 0.5rem;
}

.info {
  position: relative;
  display: flex;
  color: #888;
  cursor: default;
  outline: none;
  transition: color 0.2s ease;
}

.info:hover,
.info:focus-visible {
  color: var(--primary-color-light);
  transition: color 0.2s ease;
}

.tooltip {
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  white-space: nowrap;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  background: var(--bg-elevated, #2a2a2a);
  color: var(--text, #e6e6e6);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.info:hover .tooltip,
.info:focus-visible .tooltip {
  opacity: 1;
}
</style>
