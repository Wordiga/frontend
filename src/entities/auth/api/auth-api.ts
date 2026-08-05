import { api } from "@/shared/api/instance";

import type { MemberProfile } from "../model/types";

/**
 * 로그인한 유저 프로필 조회
 *
 * `GET /api/v1/me` — 인증 필수.
 */
export function getMyProfile() {
  return api.get<MemberProfile>("/api/v1/me");
}
