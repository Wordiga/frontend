"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  PlanContentsUpdateRequest,
  PlanListParams,
  PlanPatchRequest,
  Proposal,
  ProposalCreateRequest,
} from "../model/types";

import {
  createProposal,
  deletePlan,
  deleteProposal,
  getPlan,
  getPlanList,
  // getProposals,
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
  proposals: (planId: number) =>
    [...planKeys.detail(planId), "proposals"] as const,
};

export function usePlanList(params: PlanListParams = {}) {
  return useQuery({
    queryKey: planKeys.list(params),
    queryFn: () => getPlanList(params),
  });
}

export function usePlan(planId: number) {
  return useQuery({
    queryKey: planKeys.detail(planId),
    queryFn: () => getPlan(planId),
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

// export function useProposals(planId: number) {
//   return useQuery({
//     queryKey: planKeys.proposals(planId),
//     queryFn: () => getProposals(planId),
//   });
// }

/**
 * AI 제안서 생성. 재시도는 켜지 않습니다 — 호출마다 AI 서버가 새 DOCX를
 * 생성·저장하므로 멱등하지 않습니다(일정 생성 mutation과 같은 이유,
 * `features/generate-plan/model/use-generate-plan.ts` 참고).
 *
 * 응답으로 바로 완성된 제안서가 오므로(동기 API, api-spec.md 13) 목록을 다시
 * 불러오는 대신 캐시 맨 앞에 바로 끼워 넣습니다 — "생성 완료" 뷰어가 refetch를
 * 기다리지 않고 바로 뜨게 하기 위해서입니다.
 */
export function useCreateProposal(planId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: ProposalCreateRequest) => createProposal(planId, body),
    retry: false,
    onSuccess: (data) => {
      queryClient.setQueryData(
        planKeys.proposals(planId),
        (old: Proposal[] | undefined) => [data, ...(old ?? [])],
      );
    },
  });
}

export function useDeleteProposal(planId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (proposalId: number) => deleteProposal(planId, proposalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.proposals(planId) });
    },
  });
}
