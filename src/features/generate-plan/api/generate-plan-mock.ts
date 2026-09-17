import { mockDelay } from "@/shared/api/mock/mock-delay";
import { readMockPlans, saveMockPlan } from "@/shared/api/mock/plan-store";
import {
  estimateMockContentCost,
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

/**
 * 실 백엔드는 `startTime`/`endTime`을 `LocalTime`으로 내려주는데, Jackson의
 * `DateTimeFormatter.ISO_LOCAL_TIME`은 초가 0이어도 항상 `:ss`를 붙입니다
 * (`AiPlanResponse.parseTime`이 AI의 `"HH:mm"`에 `:00`을 붙여 `LocalTime.parse`하므로
 * 실제 값도 항상 정각). 그래서 `"09:00"`이 아니라 `"09:00:00"`으로 나갑니다 —
 * 실제 API 호출로 직접 확인된 값(2026-09-14)입니다.
 */
function minutesToClock(totalMinutes: number): string {
  const hours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  return `${hours}:${minutes}:00`;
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
  const dayCount = body.stayDays;

  const contents = body.selectedContentIds.map((contentId) => {
    const content = findMockContent(contentId);
    return {
      contentId,
      title: content?.title ?? `콘텐츠 ${contentId}`,
      contentTypeId: content?.contentTypeId ?? null,
      addr1: content?.addr1 ?? null,
      mapx: content?.mapx ?? null,
      mapy: content?.mapy ?? null,
      thumbnailUrl: content?.firstImage ?? null,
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
      const cost = estimateMockContentCost(
        content.contentId,
        body.participantCount,
      );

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
        // 실 백엔드(`PlanCostPolicy`)처럼 콘텐츠별 요금 × 참가인원(숙박은 2인 1실)의
        // 총액입니다 — 이전엔 항상 0(무료)이라 유료 콘텐츠 카드를 mock에서 볼 수
        // 없었습니다(2026-09-14 추가). 2026-09-16부터 구조화된 cost도 같이 채웁니다.
        estimatedCost: cost.totalAmount,
        cost,
        memo: null,
        thumbnailUrl: content.thumbnailUrl,
      };
    });

    return {
      dayNumber: dayIndex + 1,
      contents: planContents,
    };
  });

  const perPersonAmount = 40000 * dayCount;
  const estimatedBudget: EstimatedBudget = {
    totalAmount: perPersonAmount * body.participantCount,
    perPersonAmount,
    currency: "KRW",
    // 백엔드 PR #47(2026-09-12)부터 breakdown 값이 카테고리별 "1인" 금액으로
    // 바뀌었습니다(이전엔 참가 인원 전체 합계) — 여기도 participantCount를
    // 곱하지 않습니다.
    breakdown: {
      accommodation: dayCount > 1 ? 20000 * (dayCount - 1) : 0,
      food: 15000 * dayCount,
      activity: 5000 * dayCount,
    },
  };

  const firstSigunguName =
    resolveMockSigunguName(contents[0]?.addr1 ?? null) ?? "충남";
  // 백엔드 규칙(api-spec.md "7. AI 일정 생성 및 저장"): `{시군구} {yy년 MM월}`.
  // `visitMonth`는 `YYYY-MM` 형식입니다(2026-09-12 PR #47로 재확정).
  const [year, mm] = body.visitMonth.split("-");
  const yy = year.slice(2);
  const title = body.title?.trim() || `${firstSigunguName} ${yy}년 ${mm}월`;

  const now = new Date().toISOString().slice(0, 19);
  const planId = nextMockPlanId();

  const plan: GeneratePlanResponse = {
    planId,
    scheduleId: planId + 9000,
    title,
    visitMonth: body.visitMonth,
    stayDays: body.stayDays,
    proposal: null,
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
