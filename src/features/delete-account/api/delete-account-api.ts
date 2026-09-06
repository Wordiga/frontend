import { api } from "@/shared/api/instance";
import { env } from "@/shared/config/env";

// ⚠️ [임시] 백엔드 전체 목 모드 동안만 쓰는 임시 경로입니다.
// → docs/problem/backend-full-mock-mode.md
import { deleteMockAccount } from "./delete-account-mock";

/**
 * 회원탈퇴 (api-spec.md 17)
 *
 * `DELETE /api/v1/me` — 인증 필수. 소셜 연결 해제와 위시·일정·제안서
 * 저장 데이터까지 서버에서 함께 삭제합니다. 본문 없는 204 No Content를 반환합니다.
 */
export function deleteMyAccount() {
  if (env.useMockApi) return deleteMockAccount();

  return api.delete<void>("/api/v1/me");
}
