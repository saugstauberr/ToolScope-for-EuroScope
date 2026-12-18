<script setup lang="ts">
import { ref } from 'vue'

const cid = ref('')
const name = ref('')
const callsign = ref('')
const password = ref('')
const rating = ref('')
const hoppieCode = ref('')
</script>

<template>
  <div class="settings">
    <h1>Settings</h1>
    <p>Here you can configure the application settings.</p>

    <div class="columns">
      <div class="column">
        <div class="column-inner labels">
          <label for="cid">VATSIM CID:</label>
          <label for="name">Name:</label>
          <label for="callsign">Callsign:</label>
        </div>
        <div class="column-inner inputs">
          <input id="cid" v-model="cid" type="text" />
          <input id="name" v-model="name" type="text" />
          <input id="callsign" v-model="callsign" type="text" />
        </div>
      </div>
      <div class="column">
        <div class="column-inner labels">
          <label for="password">Password:</label>
          <label for="rating">Rating:</label>
          <label for="hoppie-code">Hoppie-Code:</label>
        </div>
        <div class="column-inner inputs">
          <input id="password" v-model="password" type="text" />
          <input id="rating" v-model="rating" type="text" />
          <input id="hoppie-code" v-model="hoppieCode" type="text" />
        </div>
      </div>
    </div>
    <button>Save!</button>
  </div>
</template>

<style>
label {
  margin-bottom: 0.5rem;
}

input {
  padding: 0.5rem;
  border: 1px solid #474747;
  background-color: #1e1e1e;
  border-radius: 4px;
  color: #c2c2c2;
  width: 15rem;

  &:focus {
    outline: none;
    border: 1px solid var(--primary-color);
  }

  transition: border 0.2s ease-in-out;
}

.columns {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
}

.column {
  display: flex;
  gap: 1rem;
}

.column-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1rem;

  &.labels {
    align-items: flex-end;
  }

  &.inputs {
    align-items: flex-start;
  }
}
</style>
