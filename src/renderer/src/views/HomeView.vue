<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()

function openSettings(): void {
  router.push('/settings')
}
</script>

<template>
  <div class="first-start">
    <h1>Homepage</h1>
    <p>You've been successfully logged in!</p>
    <p>First time user? Check the settings page before you start!</p>
    <button class="button primary" @click="openSettings">Open Settings</button>
  </div>
</template>
