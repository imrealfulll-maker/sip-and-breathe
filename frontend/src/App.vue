<script setup lang="ts">
import { useRouter } from "vue-router";
import { auth, logout } from "./auth";

const router = useRouter();
function onLogout() {
  logout();
  router.push("/login");
}
</script>

<template>
  <header v-if="auth.token" class="topbar">
    <div class="brand" @click="router.push('/drinks')">Sip &amp; Breathe</div>
    <nav>
      <router-link to="/drinks">내 술</router-link>
      <router-link to="/wishlist">위시리스트</router-link>
      <router-link to="/guide">가이드</router-link>
    </nav>
    <div class="right">
      <span class="who">{{ auth.user?.nickname || auth.user?.loginId }}</span>
      <button @click="onLogout">로그아웃</button>
    </div>
  </header>

  <main class="container">
    <router-view />
  </main>
</template>

<style scoped>
.topbar {
  display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;
  max-width: 520px; margin: 0 auto;
  padding: 0.75rem 1.1rem; border-bottom: 1px solid var(--border); background: var(--card);
}
.brand { font-weight: 700; cursor: pointer; white-space: nowrap; }
nav { display: flex; gap: 1rem; flex: 1; }
nav a { color: var(--muted); text-decoration: none; white-space: nowrap; }
nav a.router-link-active { color: var(--accent); font-weight: 600; }
.right { display: flex; align-items: center; gap: 0.75rem; }
.who { color: var(--muted); font-size: 0.9rem; white-space: nowrap; }

@media (max-width: 600px) {
  .topbar { gap: 0.6rem 0.9rem; padding: 0.6rem 1rem; }
  nav { gap: 0.9rem; order: 3; flex-basis: 100%; }
  .who { display: none; }
}
.right button { border: 1px solid var(--border); background: none; padding: 0.35rem 0.7rem; border-radius: 8px; cursor: pointer; color: var(--muted); }
.container { max-width: 520px; margin: 0 auto; padding: 1.25rem 1.1rem; }
</style>
