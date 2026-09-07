import { mockDelay } from "@/shared/api/mock/mock-delay";
import { readMockPlans, saveMockPlan } from "@/shared/api/mock/plan-store";
import {
  findMockContent,
  resolveMockSigunguName,
} from "@/shared/api/mock/tourism-catalog";

import type {
  EstimatedBudget,
  PlanContent,
  PlanDay,
} from "@/entities/plan/model/types";

import type { GeneratePlanRequest, GeneratePlanResponse } from "../model/types";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * AI 서버 대신 선택한 콘텐츠를 날짜별로 순서대로 배치만 하는 간단한 목입니다.
 * 실제 AI처럼 동선을 최적화하지는 않습니다 — 화면(일자별 카드·이동시간 표시)을
 * 확인하기 위한 용도입니다.
 *
 * ── 되돌리는 법 ─────────────────────────────────────────────
 *   `.env`에서 `NEXT_PUBLIC_USE_MOCK_API` 줄을 지운다 (이걸로 끝).
 *   완전히 걷어내려면: 이 파일 삭제 + `generate-plan-api.ts`의 분기 제거
 * ────────────────────────────────────────────────────────────
 */

function addDaysUtc(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

function countDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
}

function minutesToClock(totalMinutes: number): string {
  const hours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * 다음 mock planId. 모듈 top-level 카운터로 두면 dev 서버의 HMR·새로고침마다
 * 값이 리셋돼(localStorage는 그대로 남아있는데 카운터만 1000으로 되돌아감) 이미
 * 저장된 일정과 충돌하는 중복 planId가 계속 쌓였습니다(실제로 겪음 — QA 중
 * localStorage에 planId=1000짜리 레코드가 4개 쌓임). localStorage에 이미 저장된
 * planId 중 최댓값+1로 매번 다시 계산해 리셋에도 안전하게 만듭니다.
 */
function nextMockPlanId(): number {
  const existingIds = readMockPlans().map((plan) => plan.planId);
  return existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1000;
}

export function generateMockPlan(
  body: GeneratePlanRequest,
): Promise<GeneratePlanResponse> {
  const dayCount =
    body.stayNights !== undefined
      ? body.stayNights + 1
      : countDays(body.startDate, body.endDate);

  const contents = body.selectedContentIds.map((contentId) => {
    const content = findMockContent(contentId);
    return {
      contentId,
      title: content?.title ?? `콘텐츠 ${contentId}`,
      contentTypeId: content?.contentTypeId ?? null,
      addr1: content?.addr1 ?? null,
      mapx: content?.mapx ?? null,
      mapy: content?.mapy ?? null,
    };
  });

  // 콘텐츠를 날짜 수만큼 균등하게 나눠 배치합니다 (AI 동선 최적화는 흉내 내지 않음).
  const perDay: (typeof contents)[number][][] = Array.from(
    { length: dayCount },
    () => [],
  );
  contents.forEach((content, index) => {
    perDay[index % dayCount].push(content);
  });

  const days: PlanDay[] = perDay.map((dayContents, dayIndex) => {
    let cursorMinutes = 9 * 60; // 09:00부터 시작

    const planContents: PlanContent[] = dayContents.map((content, index) => {
      const durationMinutes = 90;
      const travelTimeMinutes = index === 0 ? null : 15 + (index % 3) * 5;
      const travelDistanceMeters = index === 0 ? null : 800 + (index % 3) * 400;

      if (travelTimeMinutes) cursorMinutes += travelTimeMinutes;
      const startTime = minutesToClock(cursorMinutes);
      cursorMinutes += durationMinutes;
      const endTime = minutesToClock(cursorMinutes);

      return {
        sequence: index + 1,
        contentId: content.contentId,
        title: content.title,
        contentTypeId: content.contentTypeId,
        addr1: content.addr1,
        mapx: content.mapx,
        mapy: content.mapy,
        startTime,
        endTime,
        durationMinutes,
        travelTimeMinutes,
        travelDistanceMeters,
        estimatedCost: 0,
        memo: null,
      };
    });

    return {
      dayNumber: dayIndex + 1,
      date: addDaysUtc(body.startDate, dayIndex),
      contents: planContents,
    };
  });

  const perPersonAmount = 40000 * dayCount;
  const estimatedBudget: EstimatedBudget = {
    totalAmount: perPersonAmount * body.participantCount,
    perPersonAmount,
    currency: "KRW",
    breakdown: {
      accommodation:
        dayCount > 1 ? 20000 * (dayCount - 1) * body.participantCount : 0,
      food: 15000 * dayCount * body.participantCount,
      activity: 5000 * dayCount * body.participantCount,
    },
  };

  const firstSigunguName =
    resolveMockSigunguName(contents[0]?.addr1 ?? null) ?? "충남";
  const [month, day] = body.startDate.split("-").slice(1);
  const title = body.title?.trim() || `${firstSigunguName} ${month}${day}`;

  const now = new Date().toISOString().slice(0, 19);
  const planId = nextMockPlanId();

  const plan: GeneratePlanResponse = {
    planId,
    scheduleId: planId + 9000,
    title,
    startDate: body.startDate,
    endDate: body.endDate,
    participantCount: body.participantCount,
    estimatedBudget,
    days,
    createdAt: now,
    updatedAt: now,
  };

  // 일정생성 결과 화면·"내 일정" 화면이 그대로 읽을 수 있도록 저장해둡니다
  // (shared/api/mock/plan-store.ts, entities/plan/api/plan-mock.ts).
  saveMockPlan(plan);

  return mockDelay(plan);
}
