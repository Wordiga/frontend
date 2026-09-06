import { api } from "@/shared/api/instance";

/**
 * 회원탈퇴 (api-spec.md 17)
 *
 * `DELETE /api/v1/me` — 인증 필수. 소셜 연결 해제와 위시·일정·제안서
 * 저장 데이터까지 서버에서 함께 삭제합니다. 본문 없는 204 No Content를 반환합니다.
 */
export function deleteMyAccount() {
  return api.delete<void>("/api/v1/me");
}
