import { mockDelay } from "@/shared/api/mock/mock-delay";
import { clearMockStorage } from "@/shared/api/mock/mock-storage";
import { PLAN_MOCK_STORAGE_KEY } from "@/shared/api/mock/plan-store";

import { WISH_MOCK_STORAGE_KEY } from "@/entities/wish/api/wish-mock";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 실제 회원탈퇴처럼 위시·일정 등 저장된 목 데이터를 같이 지웁니다.
 * 토큰 삭제는 여기서 하지 않습니다 — 실 API와 마찬가지로 호출부(`features/auth-logout`
 * 조합)가 담당합니다.
 */
export function deleteMockAccount(): Promise<void> {
  clearMockStorage(WISH_MOCK_STORAGE_KEY);
  clearMockStorage(PLAN_MOCK_STORAGE_KEY);
  return mockDelay(undefined);
}
