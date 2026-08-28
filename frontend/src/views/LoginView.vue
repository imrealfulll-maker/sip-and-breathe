<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { login, register } from "../auth";

const router = useRouter();
const mode = ref<"login" | "register">("login");
const loginId = ref("");
const password = ref("");
const nickname = ref("");
const error = ref("");
const loading = ref(false);

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    if (mode.value === "register") {
      await register(loginId.value, password.value, nickname.value || undefined);
    }
    await login(loginId.value, password.value);
    router.push("/drinks");
  } catch (e: any) {
    error.value = e.message ?? "오류가 발생했습니다";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="auth">
    <h1>Sip &amp; Breathe</h1>
    <p class="sub">한 모금, 그리고 음미.</p>

    <div class="tabs">
      <button :class="{ on: mode === 'login' }" @click="mode = 'login'">로그인</button>
      <button :class="{ on: mode === 'register' }" @click="mode = 'register'">회원가입</button>
    </div>

    <form @submit.prevent="submit">
      <input v-model="loginId" placeholder="아이디 (이메일)" autocomplete="username" />
      <input v-model="password" type="password" placeholder="비밀번호" autocomplete="current-password" />
      <input v-if="mode === 'register'" v-model="nickname" placeholder="닉네임 (선택)" />
      <button type="submit" :disabled="loading">
        {{ loading ? "처리 중..." : mode === "login" ? "로그인" : "가입하고 시작" }}
      </button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.auth { max-width: 360px; margin: 8vh auto; padding: 0 1rem; text-align: center; }
h1 { margin-bottom: 0.25rem; }
.sub { color: var(--muted); margin-top: 0; }
.tabs { display: flex; gap: 0.5rem; margin: 1.5rem 0 1rem; }
.tabs button { flex: 1; background: none; border: 1px solid var(--border); color: var(--muted); padding: 0.5rem; border-radius: 8px; cursor: pointer; }
.tabs button.on { background: var(--accent); color: #fff; border-color: var(--accent); }
form { display: flex; flex-direction: column; gap: 0.6rem; }
input { padding: 0.7rem; border: 1px solid var(--border); border-radius: 8px; font-size: 1rem; }
form > button { padding: 0.75rem; border: none; border-radius: 8px; background: var(--accent); color: #fff; font-size: 1rem; cursor: pointer; }
form > button:disabled { opacity: 0.6; }
.error { color: #d33; margin-top: 1rem; }
</style>
