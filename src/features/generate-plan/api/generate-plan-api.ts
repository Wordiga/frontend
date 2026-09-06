import { api } from "@/shared/api/instance";

import type { GeneratePlanRequest, GeneratePlanResponse } from "../model/types";

/**
 * AI 일정 생성 및 저장 (api-spec.md 7)
 *
 * `POST /api/v1/plans/generate` — **인증 필수.** 401이면 `shared/api/instance.ts`가
 * 공통으로 로그인 유도 화면으로 보냅니다.
 *
 * 같은 조건으로 다시 호출해도 기존 일정을 덮어쓰지 않고 새 `planId`로 저장됩니다.
 * 백엔드가 AI 서버를 동기로 호출하며 **응답 타임아웃이 45초**라, 호출부에서는
 * 일반 스피너가 아니라 전용 로딩 화면이 필요합니다.
 */
export function generatePlan(body: GeneratePlanRequest) {
  return api.post<GeneratePlanResponse>("/api/v1/plans/generate", body);
}
