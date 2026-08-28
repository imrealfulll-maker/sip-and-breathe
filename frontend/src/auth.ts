// 로그인 상태 관리 (전역). 토큰·사용자 정보를 반응형으로 보관 + localStorage에 저장.
import { reactive } from "vue";
import { api } from "./api";

type User = { id: number; loginId: string; nickname?: string };

export const auth = reactive({
  token: localStorage.getItem("token") as string | null,
  user: JSON.parse(localStorage.getItem("user") || "null") as User | null,
});

export async function login(loginId: string, password: string) {
  const data = await api<{ token: string; user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ loginId, password }),
  });
  auth.token = data.token;
  auth.user = data.user;
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

export async function register(loginId: string, password: string, nickname?: string) {
  await api("/auth/register", {
    method: "POST",
    body: JSON.stringify({ loginId, password, nickname }),
  });
}

export function logout() {
  auth.token = null;
  auth.user = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
