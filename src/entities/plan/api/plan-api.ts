import { ApiError } from "@/shared/api/api-error";
import { api } from "@/shared/api/instance";
import { env } from "@/shared/config/env";

import type {
  PlanContentsUpdateRequest,
  PlanDetailResponse,
  PlanListParams,
  PlanListResponse,
  PlanPatchRequest,
  Proposal,
  RainAlternativeResponse,
} from "../model/types";

// ⚠️ [임시] 백엔드 전체 목 모드 동안만 쓰는 임시 경로입니다.
// → docs/problem/backend-full-mock-mode.md
import {
  createMockProposal,
  deleteMockPlanRecord,
  deleteMockProposal,
  getMockPlanDetail,
  getMockPlanList,
  getMockRainAlternatives,
  patchMockPlan,
  putMockPlanContents,
} from "./plan-mock";

function planNotFound(): never {
  throw new ApiError(404, "Not Found", {
    code: "PLAN_NOT_FOUND",
    message: "일정을 찾을 수 없습니다.",
  });
}

/** 내 일정 목록 조회 (api-spec.md 8). `GET /api/v1/plans` — 인증 필수. */
export function getPlanList(params: PlanListParams = {}) {
  if (env.useMockApi) return getMockPlanList(params);

  return api.get<PlanListResponse>("/api/v1/plans", { params: { ...params } });
}

/** 내 일정 상세 조회 (api-spec.md 9). `GET /api/v1/plans/{planId}` — 인증 필수. */
export async function getPlan(planId: number) {
  if (env.useMockApi) {
    const plan = await getMockPlanDetail(planId);
    return plan ?? planNotFound();
  }

  return api.get<PlanDetailResponse>(`/api/v1/plans/${planId}`);
}

/** 내 일정 기본정보 수정 (api-spec.md 10). `PATCH /api/v1/plans/{planId}` — 인증 필수. */
export async function patchPlan(planId: number, body: PlanPatchRequest) {
  if (env.useMockApi) {
    const plan = await patchMockPlan(planId, body);
    return plan ?? planNotFound();
  }

  return api.patch<PlanDetailResponse>(`/api/v1/plans/${planId}`, body);
}

/** 내 일정 콘텐츠 수정 (api-spec.md 11). `PUT /api/v1/plans/{planId}/contents` — 인증 필수. */
export async function putPlanContents(
  planId: number,
  body: PlanContentsUpdateRequest,
) {
  if (env.useMockApi) {
    const plan = await putMockPlanContents(planId, body);
    return plan ?? planNotFound();
  }

  return api.put<PlanDetailResponse>(`/api/v1/plans/${planId}/contents`, body);
}

/** 내 일정 삭제 (api-spec.md 12). `DELETE /api/v1/plans/{planId}` — 인증 필수, 204 No Content. */
export function deletePlan(planId: number) {
  if (env.useMockApi) return deleteMockPlanRecord(planId);

  return api.delete<void>(`/api/v1/plans/${planId}`);
}

/**
 * AI 제안서 DOCX 생성 (api-spec.md 13). `POST /api/v1/plans/{planId}/proposals` —
 * 인증 필수. 2026-09-10부터 요청 본문이 없습니다(파일명·조직명을 백엔드가 고정
 * 규칙으로 생성) — 일정 하나당 제안서 1개만 유지되며 다시 호출하면 기존 걸
 * 교체합니다. 제안서 목록 조회 API는 이 변경과 함께 삭제됐습니다 — 최신 제안서는
 * `GET /api/v1/plans/{planId}` 응답의 `proposal` 필드로 옵니다.
 */
export function createProposal(planId: number) {
  if (env.useMockApi) return createMockProposal(planId);

  return api.post<Proposal>(`/api/v1/plans/${planId}/proposals`);
}

/** 제안서 영구 삭제 (api-spec.md 14). `DELETE /api/v1/plans/{planId}/proposals/{proposalId}` — 인증 필수, 204. */
export function deleteProposal(planId: number, proposalId: number) {
  if (env.useMockApi) return deleteMockProposal(planId, proposalId);

  return api.delete<void>(`/api/v1/plans/${planId}/proposals/${proposalId}`);
}

/**
 * 우천 대체 장소 조회 (api-spec.md 9-1). `GET /api/v1/plans/{planId}/rain-alternatives`
 * — 인증 필수, 본인 일정만(404).
 */
export async function getRainAlternatives(planId: number) {
  if (env.useMockApi) {
    const result = await getMockRainAlternatives(planId);
    return result ?? planNotFound();
  }

  return api.get<RainAlternativeResponse>(
    `/api/v1/plans/${planId}/rain-alternatives`,
  );
}
