// 백엔드(Express, 4000) 호출용 공용 함수.
// - 저장된 토큰을 자동으로 Authorization 헤더에 붙임
// - JSON 파싱, 실패 시 에러 throw
const BASE = "http://localhost:4000";

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { ...(options.headers as Record<string, string>) };
  if (options.body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(BASE + path, { ...options, headers });
  if (res.status === 204) return undefined as T; // 본문 없음(삭제 등)

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `요청 실패 (${res.status})`);
  return data as T;
}
