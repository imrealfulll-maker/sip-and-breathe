// 화면(페이지) 라우팅 + 로그인 가드
import { createRouter, createWebHistory } from "vue-router";
import { auth } from "./auth";
import LoginView from "./views/LoginView.vue";
import DrinksView from "./views/DrinksView.vue";
import DrinkDetailView from "./views/DrinkDetailView.vue";
import WishlistView from "./views/WishlistView.vue";
import GuideView from "./views/GuideView.vue";

const routes = [
  { path: "/login", component: LoginView, meta: { public: true } },
  { path: "/", redirect: "/drinks" },
  { path: "/drinks", component: DrinksView },
  { path: "/drinks/:id", component: DrinkDetailView },
  { path: "/wishlist", component: WishlistView },
  { path: "/guide", component: GuideView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 로그인 안 했으면 보호 페이지 접근 시 /login 으로, 로그인 상태로 /login 가면 목록으로
router.beforeEach((to) => {
  if (!to.meta.public && !auth.token) return "/login";
  if (to.path === "/login" && auth.token) return "/drinks";
});

export default router;
