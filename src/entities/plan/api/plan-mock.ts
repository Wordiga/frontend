import { mockDelay } from "@/shared/api/mock/mock-delay";
import {
  readMockStorage,
  writeMockStorage,
} from "@/shared/api/mock/mock-storage";
import {
  deleteMockPlan,
  findMockPlan,
  readMockPlans,
  updateMockPlan,
} from "@/shared/api/mock/plan-store";
import { findMockContent } from "@/shared/api/mock/tourism-catalog";

import type {
  PlanContentsUpdateRequest,
  PlanDetailResponse,
  PlanListParams,
  PlanListResponse,
  PlanPatchRequest,
  PlanSummary,
  Proposal,
  ProposalCreateRequest,
} from "../model/types";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * 원래 `shared/api/mock/future-plans-mock.ts`에 "화면을 만들 때 옮기라"는 안내와
 * 함께 미리 준비돼 있던 함수들입니다. 이 화면(일정생성 결과 페이지)을 만들며 이
 * 파일로 옮기고 `entities/plan/model/types.ts`의 실제 응답 타입에 맞췄습니다.
 *
 * `shared/api/mock/plan-store.ts`의 `MockPlanRecord`는 `PlanDetailResponse`와
 * 필드가 구조적으로 같아 캐스팅 없이 그대로 씁니다(shared 레이어는 entities를
 * import할 수 없어 타입이 두 곳에 선언돼 있습니다 — 의도적 중복).
 */

function toSummary(plan: PlanDetailResponse): PlanSummary {
  const firstContentId = plan.days[0]?.contents[0]?.contentId;
  const contentCount = plan.days.reduce(
    (sum, day) => sum + day.contents.length,
    0,
  );

  return {
    planId: plan.planId,
    scheduleId: plan.scheduleId,
    title: plan.title,
    startDate: plan.startDate,
    endDate: plan.endDate,
    visitMonth: plan.visitMonth,
    stayDays: plan.stayDays,
    proposal: plan.proposal,
    participantCount: plan.participantCount,
    thumbnailUrl: firstContentId
      ? (findMockContent(firstContentId)?.firstImage ?? null)
      : null,
    contentCount,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}

export function getMockPlanList({
  page = 0,
  size = 20,
  sort = "LATEST",
}: PlanListParams = {}): Promise<PlanListResponse> {
  const plans = [...readMockPlans()].sort((a, b) =>
    sort === "START_DATE_ASC"
      ? a.startDate.localeCompare(b.startDate)
      : b.createdAt.localeCompare(a.createdAt),
  );

  const start = page * size;
  const items = plans.slice(start, start + size).map(toSummary);

  return mockDelay({ items, page, size, hasNext: start + size < plans.length });
}

export function getMockPlanDetail(
  planId: number,
): Promise<PlanDetailResponse | null> {
  return mockDelay(findMockPlan(planId) ?? null);
}

export function patchMockPlan(
  planId: number,
  body: PlanPatchRequest,
): Promise<PlanDetailResponse | null> {
  const updated = updateMockPlan(planId, (plan) => ({
    ...plan,
    ...(body.title !== undefined ? { title: body.title } : {}),
    ...(body.participantCount !== undefined
      ? { participantCount: body.participantCount }
      : {}),
    updatedAt: new Date().toISOString().slice(0, 19),
  }));

  return mockDelay(updated ?? null);
}

export function putMockPlanContents(
  planId: number,
  body: PlanContentsUpdateRequest,
): Promise<PlanDetailResponse | null> {
  const updated = updateMockPlan(planId, (plan) => ({
    ...plan,
    days: body.days.map(({ dayNumber, contentIds }) => ({
      dayNumber,
      date:
        plan.days.find((d) => d.dayNumber === dayNumber)?.date ??
        plan.startDate,
      contents: contentIds.map((contentId, index) => {
        const content = findMockContent(contentId);
        return {
          sequence: index + 1,
          contentId,
          title: content?.title ?? `콘텐츠 ${contentId}`,
          contentTypeId: content?.contentTypeId ?? null,
          addr1: content?.addr1 ?? null,
          mapx: content?.mapx ?? null,
          mapy: content?.mapy ?? null,
          // 콘텐츠·순서가 바뀐 구간은 AI 재계산 전까지 시간 정보를 null로 둡니다 (api-spec.md 11).
          startTime: null,
          endTime: null,
          durationMinutes: null,
          travelTimeMinutes: null,
          travelDistanceMeters: null,
          estimatedCost: null,
          memo: null,
        };
      }),
    })),
    updatedAt: new Date().toISOString().slice(0, 19),
  }));

  return mockDelay(updated ?? null);
}

export function deleteMockPlanRecord(planId: number): Promise<void> {
  deleteMockPlan(planId);
  return mockDelay(undefined);
}

// ── AI 제안서 생성/조회/삭제 (api-spec.md 13~15) ──

const PROPOSAL_MOCK_STORAGE_KEY = "wordiga-mock-proposals";

function readMockProposals(): Proposal[] {
  return readMockStorage<Proposal[]>(PROPOSAL_MOCK_STORAGE_KEY, []);
}

function writeMockProposals(proposals: Proposal[]): void {
  writeMockStorage(PROPOSAL_MOCK_STORAGE_KEY, proposals);
}

/**
 * 다음 mock proposalId. `generate-plan-mock.ts`의 `nextMockPlanId`와 같은 이유로
 * top-level 카운터 대신 localStorage 최댓값+1로 매번 계산합니다(HMR·새로고침에
 * 카운터가 리셋돼도 중복 안 남).
 */
function nextMockProposalId(): number {
  const existingIds = readMockProposals().map(
    (proposal) => proposal.proposalId,
  );
  return existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;
}

export function createMockProposal(
  planId: number,
  body: ProposalCreateRequest,
): Promise<Proposal> {
  const plan = findMockPlan(planId);
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const proposal: Proposal = {
    proposalId: nextMockProposalId(),
    planId,
    fileName: `${body.proposalTitle?.trim() || `${plan?.title ?? "일정"} 제안서`}.docx`,
    fileSize: 152_340,
    // 목 모드는 실제 파일을 만들지 않습니다 — 미리보기·다운로드는 화면에서
    // "목 모드에서는 지원하지 않습니다" 안내로 대체하세요.
    previewUrl: "about:blank",
    downloadUrl: "about:blank",
    pdfUrl: "about:blank",
    docxUrl: "about:blank",
    createdAt: now.toISOString().slice(0, 19),
    expiresAt: expires.toISOString().slice(0, 19),
  };

  writeMockProposals([proposal, ...readMockProposals()]);
  return mockDelay(proposal);
}

export function listMockProposals(planId: number): Promise<Proposal[]> {
  return mockDelay(
    readMockProposals().filter((proposal) => proposal.planId === planId),
  );
}

export function deleteMockProposal(
  planId: number,
  proposalId: number,
): Promise<void> {
  writeMockProposals(
    readMockProposals().filter(
      (proposal) =>
        !(proposal.planId === planId && proposal.proposalId === proposalId),
    ),
  );
  return mockDelay(undefined);
}
