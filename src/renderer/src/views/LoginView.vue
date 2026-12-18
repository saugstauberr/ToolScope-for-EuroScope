<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const message = ref('')
const isLoggingIn = ref(false)
let unsubscribe: (() => void) | undefined = undefined

onMounted(async () => {
  unsubscribe = window.api.auth.onLoginSuccess(() => {
    router.push('/home')
  })

  const savedToken = await window.electron.ipcRenderer.invoke('request-saved-token')
  if (savedToken) {
    isLoggingIn.value = true
    await window.electron.ipcRenderer.invoke('start-login')
  }
})

onUnmounted(() => {
  unsubscribe?.()
})

function reset(): void {
  window.electron.ipcRenderer.invoke('reset-login')
  message.value = 'Login reset. Please try again.'
  isLoggingIn.value = false
}

async function login(): Promise<void> {
  if (isLoggingIn.value) return

  isLoggingIn.value = true
  await window.electron.ipcRenderer.invoke('start-login')
}

function help(): void {
  const url = 'https://github.com/saugstauberr/ToolScope-for-EuroScope/issues'
  window.open(url, '_blank')
}
</script>

<template>
  <div class="first-start">
    <img src="../assets/icon.png" alt="ToolScope Icon" width="100" height="100" />
    <h1>Welcome to ToolScope!</h1>
    <p>
      <b>It seems like this is your first time running the application.</b> <br />Before you can use
      ToolScope, you need to configure the application and login at aero-nav.com. For this you'll
      need your VATSIM and Navigraph credentials.
    </p>
    <p class="note">{{ message }}</p>
    <div class="buttons">
      <a
        id="login-button"
        class="button primary"
        :aria-disabled="isLoggingIn"
        :class="{ disabled: isLoggingIn }"
        @click="login"
      >
        {{ isLoggingIn ? 'Logging in...' : 'Login via VATSIM/Navigraph' }}
      </a>
      <a class="button secondary" @click="help">Get help</a>
    </div>
    <p class="underline">
      Note: You don't need a paid Navigraph subscription to use ToolScope or aero-nav.com.
    </p>
    <p class="underline" @click="reset">
      Something went wrong and your button is disabled? Click here to reset!
    </p>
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
