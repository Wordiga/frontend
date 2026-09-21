"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  PlanContentsUpdateRequest,
  PlanDetailResponse,
  PlanListParams,
  PlanPatchRequest,
} from "../model/types";

import {
  createProposal,
  deletePlan,
  deleteProposal,
  getPlan,
  getPlanList,
  getRainAlternatives,
  patchPlan,
  putPlanContents,
} from "./plan-api";

/**
 * 쿼리 키 팩토리.
 * (`invalidateQueries({ queryKey: planKeys.lists() })` → 모든 일정 목록 무효화)
 */
export const planKeys = {
  all: ["plans"] as const,
  lists: () => [...planKeys.all, "list"] as const,
  list: (params: PlanListParams) => [...planKeys.lists(), params] as const,
  details: () => [...planKeys.all, "detail"] as const,
  detail: (planId: number) => [...planKeys.details(), planId] as const,
  rainAlternatives: (planId: number) =>
    [...planKeys.detail(planId), "rain-alternatives"] as const,
};

export function usePlanList(
  params: PlanListParams = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: planKeys.list(params),
    queryFn: () => getPlanList(params),
    enabled: options.enabled,
  });
}

export function usePlan(planId: number) {
  return useQuery({
    queryKey: planKeys.detail(planId),
    queryFn: () => getPlan(planId),
  });
}

/**
 * 우천 대체 장소 조회. 카드의 "우천시 추천" 줄에 쓰는 참고 정보라, 실패해도
 * (예: 방금 삭제된 일정) 재시도하지 않고 호출부가 조용히 숨기게 둡니다
 * (`weather-queries.ts`의 `useMonthlyWeather`와 같은 패턴).
 */
export function useRainAlternatives(planId: number) {
  return useQuery({
    queryKey: planKeys.rainAlternatives(planId),
    queryFn: () => getRainAlternatives(planId),
    retry: false,
  });
}

/** 일정 제목·참가 인원 수정. 성공 시 상세·목록 캐시를 갱신합니다. */
export function usePatchPlan(planId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PlanPatchRequest) => patchPlan(planId, body),
    onSuccess: (data) => {
      queryClient.setQueryData(planKeys.detail(planId), data);
      queryClient.invalidateQueries({ queryKey: planKeys.lists() });
    },
  });
}

/**
 * 일정 콘텐츠(순서·추가·삭제) 수정. "편집 완료" 클릭 시 1회 호출합니다
 * (드래그·추가·삭제 중간 상태는 화면에서 로컬 상태로만 들고 있다가 여기로 모아 보냅니다).
 */
export function usePutPlanContents(planId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PlanContentsUpdateRequest) =>
      putPlanContents(planId, body),
    onSuccess: (data) => {
      queryClient.setQueryData(planKeys.detail(planId), data);
      queryClient.invalidateQueries({ queryKey: planKeys.lists() });
    },
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planId: number) => deletePlan(planId),
    onSuccess: (_data, planId) => {
      queryClient.removeQueries({ queryKey: planKeys.detail(planId) });
      queryClient.invalidateQueries({ queryKey: planKeys.lists() });
    },
  });
}

/**
 * AI 제안서 생성. 재시도는 켜지 않습니다 — 호출마다 AI 서버가 새 DOCX를
 * 생성·저장하므로 멱등하지 않습니다(일정 생성 mutation과 같은 이유,
 * `features/generate-plan/model/use-generate-plan.ts` 참고).
 *
 * 2026-09-10부터 요청 본문이 없고, 제안서 목록 조회 API도 삭제돼 응답이 바로
 * 일정 상세의 `proposal` 필드 자리를 대신합니다 — 목록을 refetch하는 대신
 * 상세 캐시의 `proposal`만 바로 갱신해 "생성 완료" 뷰어가 즉시 뜨게 합니다.
 */
export function useCreateProposal(planId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => createProposal(planId),
    retry: false,
    onSuccess: (proposal) => {
      queryClient.setQueryData<PlanDetailResponse | undefined>(
        planKeys.detail(planId),
        (old) => (old ? { ...old, proposal } : old),
      );
    },
  });
}

export function useDeleteProposal(planId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (proposalId: number) => deleteProposal(planId, proposalId),
    onSuccess: () => {
      queryClient.setQueryData<PlanDetailResponse | undefined>(
        planKeys.detail(planId),
        (old) => (old ? { ...old, proposal: null } : old),
      );
    },
  });
}
