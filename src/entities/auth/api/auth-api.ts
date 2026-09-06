import { api } from "@/shared/api/instance";
import { env } from "@/shared/config/env";

import type { MemberProfile } from "../model/types";

// ⚠️ [임시] 백엔드 전체 목 모드 동안만 쓰는 임시 경로입니다.
// → docs/problem/backend-full-mock-mode.md
import { getMockMyProfile } from "./auth-mock";

/**
 * 로그인한 유저 프로필 조회
 *
 * `GET /api/v1/me` — 인증 필수.
 */
export function getMyProfile() {
  if (env.useMockApi) return getMockMyProfile();

  return api.get<MemberProfile>("/api/v1/me");
}
