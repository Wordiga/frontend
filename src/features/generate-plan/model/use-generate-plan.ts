"use client";

import { useMutation } from "@tanstack/react-query";

import { generatePlan } from "../api/generate-plan-api";

/**
 * AI 일정 생성 mutation.
 *
 * 재시도는 켜지 않습니다 — 호출 1건이 AI 서버를 최대 45초 점유하고, 성공할
 * 때마다 새 `planId`로 일정이 하나씩 더 저장되기 때문입니다(멱등하지 않음).
 * `AI_SERVER_UNAVAILABLE`(503) 같은 재시도 가능한 오류를 다시 시도할지는
 * 화면에서 사용자 행동(다시 생성 버튼)으로 처리하세요.
 *
 * 생성된 일정은 "내 일정" 목록 캐시에 영향을 주지만, 그 화면이 아직 없어
 * (docs/done/2026-09-07-ai-plan-proposal-frontend.md) 무효화 대상 쿼리 키가 없습니다.
 * `entities/plan`이 생기면 `onSuccess`에서 목록 키를 무효화하세요.
 */
export function useGeneratePlan() {
  return useMutation({
    mutationFn: generatePlan,
    retry: false,
  });
}
