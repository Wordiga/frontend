import { readMockStorage, writeMockStorage } from "./mock-storage";
import type { MockContentCost } from "./tourism-catalog";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * `POST /api/v1/plans/generate` 목(`features/generate-plan/api/generate-plan-mock.ts`)이
 * 만든 일정을 저장해뒀다가, 일정생성 결과 화면(`entities/plan/api/plan-mock.ts`)이
 * 그대로 읽을 수 있게 합니다.
 *
 * 필드 모양은 백엔드 `PlanDetailResponse`(api-spec.md 7·9) 그대로입니다. shared
 * 레이어는 features/entities를 import할 수 없어(FSD 단방향) 타입을 여기 자체
 * 선언으로 복제했습니다 — `generate-plan-mock.ts`의 응답 객체는 필드가 구조적으로
 * 같아서 캐스팅 없이 그대로 넘길 수 있습니다.
 */
export interface MockPlanContent {
  sequence: number;
  contentId: string;
  title: string;
  contentTypeId: string | null;
  addr1: string | null;
  mapx: number | null;
  mapy: number | null;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  travelTimeMinutes: number | null;
  travelDistanceMeters: number | null;
  estimatedCost: number | null;
  cost: MockContentCost | null;
  memo: string | null;
  thumbnailUrl: string | null;
}

export interface MockPlanDay {
  dayNumber: number;
  contents: MockPlanContent[];
}

export interface MockEstimatedBudget {
  totalAmount: number | null;
  perPersonAmount: number | null;
  currency: string | null;
  breakdown: Record<string, number> | null;
}

/** `entities/plan`의 `Proposal`과 같은 모양(AI 제안서 메타데이터). */
export interface MockProposal {
  proposalId: number;
  planId: number;
  fileName: string;
  fileSize: number;
  docxUrl: string;
  pdfUrl: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface MockPlanRecord {
  planId: number;
  scheduleId: number | null;
  title: string;
  visitMonth: string;
  stayDays: number;
  proposal: MockProposal | null;
  participantCount: number;
  estimatedBudget: MockEstimatedBudget | null;
  days: MockPlanDay[];
  createdAt: string;
  updatedAt: string;
}

export const PLAN_MOCK_STORAGE_KEY = "wordiga-mock-plans";

/**
 * planId 중복 레코드를 걸러냅니다(먼저 나온 것 = 최신 유지, `saveMockPlan`이
 * 새 항목을 앞에 붙이는 순서와 일치). 예전 버전의 mock plan 생성기가 새로고침·
 * HMR마다 id 카운터를 1000으로 리셋해 실제로 중복 저장된 적이 있어(id 발급은
 * `generate-plan-mock.ts`에서 고쳤지만, 그 버그로 이미 만들어진 localStorage
 * 데이터는 저절로 안 고쳐짐) 읽을 때마다 한 번 더 정리합니다.
 */
export function readMockPlans(): MockPlanRecord[] {
  const plans = readMockStorage<MockPlanRecord[]>(PLAN_MOCK_STORAGE_KEY, []);
  const seen = new Set<number>();
  const deduped = plans.filter((plan) => {
    if (seen.has(plan.planId)) return false;
    seen.add(plan.planId);
    return true;
  });

  if (deduped.length !== plans.length) writeMockPlans(deduped);
  return deduped;
}

function writeMockPlans(plans: MockPlanRecord[]): void {
  writeMockStorage(PLAN_MOCK_STORAGE_KEY, plans);
}

export function saveMockPlan(plan: MockPlanRecord): void {
  writeMockPlans([plan, ...readMockPlans()]);
}

export function findMockPlan(planId: number): MockPlanRecord | undefined {
  return readMockPlans().find((plan) => plan.planId === planId);
}

export function updateMockPlan(
  planId: number,
  updater: (plan: MockPlanRecord) => MockPlanRecord,
): MockPlanRecord | undefined {
  let updated: MockPlanRecord | undefined;

  writeMockPlans(
    readMockPlans().map((plan) => {
      if (plan.planId !== planId) return plan;
      updated = updater(plan);
      return updated;
    }),
  );

  return updated;
}

export function deleteMockPlan(planId: number): void {
  writeMockPlans(readMockPlans().filter((plan) => plan.planId !== planId));
}
