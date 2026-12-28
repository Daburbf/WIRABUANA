import { createApp, h } from "vue";
import { createRouter, createWebHistory, RouterView } from "vue-router";
import App from "./App.vue";
import "./style.css";
document.addEventListener(
  "invalid",
  (e) => {
    const field = e.target as HTMLInputElement;
    field.setCustomValidity(
      field.validity.valueMissing
        ? "Lengkapi isian ini."
        : field.validity.tooShort
          ? "Tambahkan beberapa karakter lagi."
          : "Periksa format atau batas nilai isian ini.",
    );
  },
  true,
);
document.addEventListener(
  "input",
  (e) => {
    (e.target as HTMLInputElement).setCustomValidity?.("");
  },
  true,
);
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: "/:pathMatch(.*)*", component: App }],
  scrollBehavior(to, from, saved) {
    return (
      saved ||
      (to.path !== from.path ||
      to.query.school !== from.query.school ||
      to.query.org !== from.query.org ||
      to.query.year !== from.query.year ||
      to.query.album !== from.query.album ||
      to.query.id !== from.query.id
        ? { top: 0 }
        : false)
    );
  },
});
createApp({ render: () => h(RouterView) })
  .use(router)
  .mount("#app");
