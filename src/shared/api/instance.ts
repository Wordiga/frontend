import { env } from "@/shared/config/env";
import { tokenStorage } from "@/shared/lib/token-storage";

import { ApiError } from "./api-error";

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** 인증 헤더 첨부 여부. 기본 true. products처럼 비회원 접근 가능한 API는 false로 호출 */
  auth?: boolean;
}

/**
 * 401 응답 발생 시 공통 처리.
 * - 토큰 삭제 (문서 4단계 로그아웃과 동일한 처리)
 * - 로그인 페이지로 이동
 *
 * 주의(FSD 레이어 규칙): shared 레이어는 entities 레이어를 import 하면 안 되므로,
 * 여기서 entities/auth의 Zustand store를 직접 건드리지 않습니다.
 * 어차피 전체 페이지 리다이렉트가 일어나므로 store는 재마운트 시 자연히 초기화됩니다.
 */
function handleUnauthorized() {
  tokenStorage.remove();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;
  const token = auth ? tokenStorage.get() : null;

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "Unauthorized");
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => undefined);
    throw new ApiError(response.status, response.statusText, payload);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/**
 * 모든 API 호출은 이 객체를 통해서만 나가도록 강제합니다.
 * (컴포넌트에서 fetch()를 직접 호출하지 않기 - 토큰 첨부/401 처리를 놓치게 됨)
 */
export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
