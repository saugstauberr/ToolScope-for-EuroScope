import { createRouter, createWebHashHistory } from "vue-router";
import FirstStartView from "./views/FirstStartView.vue";
import HomeView from "./views/HomeView.vue";

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", component: FirstStartView },
    { path: "/HomeView", component: HomeView }
  ],
});