/**
 * 🔴 임시 목 모드 공용 유틸 (docs/problem/backend-full-mock-mode.md)
 *
 * 위시·일정처럼 "등록/삭제"가 있는 목 데이터는 새로고침해도 남아있어야 QA가 됩니다.
 * 실제 서버 DB 대신 localStorage에 저장합니다. 회원탈퇴 목(`deleteMockAccount`)이
 * 이 모듈의 `clearMockStorage`로 전부 지웁니다.
 */
export function readMockStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeMockStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function clearMockStorage(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}
