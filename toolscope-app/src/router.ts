import { createRouter, createWebHashHistory } from "vue-router";
import FirstStartView from "./views/FirstStartView.vue";

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", component: FirstStartView }
  ],
});