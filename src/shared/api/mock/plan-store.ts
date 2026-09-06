import { readMockStorage, writeMockStorage } from "./mock-storage";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * `POST /api/v1/plans/generate` 목(`features/generate-plan/api/generate-plan-mock.ts`)이
 * 만든 일정을 저장해뒀다가, 아직 프론트 코드가 없는 "내 일정" 화면
 * (`shared/api/mock/future-plans-mock.ts`)이 만들어지면 그대로 읽을 수 있게 합니다.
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
  memo: string | null;
}

export interface MockPlanDay {
  dayNumber: number;
  date: string;
  contents: MockPlanContent[];
}

export interface MockEstimatedBudget {
  totalAmount: number | null;
  perPersonAmount: number | null;
  currency: string | null;
  breakdown: Record<string, number> | null;
}

export interface MockPlanRecord {
  planId: number;
  scheduleId: number | null;
  title: string;
  startDate: string;
  endDate: string;
  participantCount: number;
  estimatedBudget: MockEstimatedBudget | null;
  days: MockPlanDay[];
  createdAt: string;
  updatedAt: string;
}

export const PLAN_MOCK_STORAGE_KEY = "wordiga-mock-plans";

export function readMockPlans(): MockPlanRecord[] {
  return readMockStorage<MockPlanRecord[]>(PLAN_MOCK_STORAGE_KEY, []);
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
