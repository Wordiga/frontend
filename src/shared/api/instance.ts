import { env } from "@/shared/config/env";
import { LOGIN_REQUIRED_PATH } from "@/shared/config/routes";
import { loginReturnPath } from "@/shared/lib/login-return-path";
import { tokenStorage } from "@/shared/lib/token-storage";

import { ApiError, type ApiErrorPayload } from "./api-error";

type QueryParamValue = string | number | boolean | null | undefined;

/**
 * 쿼리 파라미터. 배열은 콤마로 join합니다.
 * (백엔드가 Spring `@RequestParam List<String>`로 받으므로 `ageGroups=20S,30S` 형태)
 */
export type QueryParams = Record<
  string,
  QueryParamValue | readonly QueryParamValue[]
>;

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** 인증 헤더 첨부 여부. 기본 true. 관광 콘텐츠처럼 비회원 접근 가능한 API는 false로 호출 */
  auth?: boolean;
  /**
   * 로그인이 필수는 아니지만(비회원도 200) 토큰이 있으면 첨부해 부가 정보를 받는 API용.
   * 401이면 로그인 화면으로 리다이렉트하지 않고, 무효 토큰만 지운 뒤 비회원 요청으로 재시도합니다.
   */
  optionalAuth?: boolean;
  /** 쿼리 파라미터. null·undefined·빈 문자열 값은 자동으로 빠집니다. */
  params?: QueryParams;
}

function isEmptyValue(value: QueryParamValue) {
  return value === undefined || value === null || value === "";
}

function buildQueryString(params?: QueryParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      const joined = value.filter((item) => !isEmptyValue(item)).join(",");
      if (joined) searchParams.set(key, joined);
      continue;
    }

    const singleValue = value as QueryParamValue;
    if (isEmptyValue(singleValue)) continue;
    searchParams.set(key, String(singleValue));
  }

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

/**
 * 401 응답 발생 시 공통 처리.
 * - 토큰 삭제 (문서 4단계 로그아웃과 동일한 처리)
 * - 로그인 유도 화면으로 이동 (`/login` 페이지가 없어 홈 + 모달 자동 오픈으로 대체.
 *   docs/problem/login-route-missing.md)
 *
 * 주의(FSD 레이어 규칙): shared 레이어는 entities 레이어를 import 하면 안 되므로,
 * 여기서 entities/auth의 Zustand store를 직접 건드리지 않습니다.
 * 어차피 전체 페이지 리다이렉트가 일어나므로 store는 재마운트 시 자연히 초기화됩니다.
 */
function handleUnauthorized() {
  tokenStorage.remove();
  if (typeof window !== "undefined") {
    loginReturnPath.save(window.location.pathname);
    window.location.href = LOGIN_REQUIRED_PATH;
  }
}

/**
 * 본문이 없는 응답을 안전하게 처리합니다.
 *
 * 204뿐 아니라 200이면서 본문이 비어있는 응답도 존재합니다.
 * (예: `DELETE /api/v1/wishes`는 명세상 본문 없는 200 OK)
 * 이 경우 response.json()은 SyntaxError를 던지므로 text로 먼저 읽고 판단합니다.
 */
async function parseBody<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, optionalAuth, params, headers, ...rest } = options;
  const token = auth ? tokenStorage.get() : null;

  const response = await fetch(
    `${env.apiBaseUrl}${path}${buildQueryString(params)}`,
    {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    },
  );

  if (response.status === 401) {
    if (optionalAuth && token) {
      tokenStorage.remove();
      return apiFetch<T>(path, { ...options, auth: false });
    }

    handleUnauthorized();
    throw new ApiError(401, "Unauthorized");
  }

  if (!response.ok) {
    const payload = await parseBody<ApiErrorPayload>(response).catch(
      () => undefined,
    );
    throw new ApiError(response.status, response.statusText, payload);
  }

  return parseBody<T>(response);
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
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  /** DELETE도 본문을 보낼 수 있습니다. (`DELETE /api/v1/wishes`가 `{ contentId }`를 요구) */
  delete: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: "DELETE", body }),
};
