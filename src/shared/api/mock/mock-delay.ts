/**
 * 🔴 임시 목 모드 공용 유틸 (docs/problem/backend-full-mock-mode.md)
 *
 * 목 응답에 실제 API 정도의 지연을 흉내 내 스켈레톤·로딩 상태를 계속 확인할 수 있게 합니다.
 */
const MOCK_DELAY_MS = 250;

export function mockDelay<T>(value: T): Promise<T> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(value), MOCK_DELAY_MS),
  );
}
