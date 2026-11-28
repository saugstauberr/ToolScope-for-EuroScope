import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./global.css"; // Pfad relativ zu main.ts

createApp(App).use(router).mount("#app");
