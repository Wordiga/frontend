import type { PlanContent, PlanDay } from "@/entities/plan/model/types";

/** 숙박(32) 콘텐츠. 헤더의 "숙소" 줄과 편집 모드의 숙소 카드 checkbox 비활성화에 씁니다. */
export const ACCOMMODATION_CONTENT_TYPE_ID = "32";

/**
 * 일정 전체에서 첫 숙박 콘텐츠를 찾습니다.
 * 여러 일자에 걸쳐 반복 배치될 수 있어(api-spec.md 11 "서로 다른 날짜에는 동일
 * 숙소 등 같은 콘텐츠를 다시 배치할 수 있습니다") 처음 나오는 것 하나만 씁니다.
 */
export function findAccommodation(days: PlanDay[]): PlanContent | null {
  for (const day of days) {
    const found = day.contents.find(
      (content) => content.contentTypeId === ACCOMMODATION_CONTENT_TYPE_ID,
    );
    if (found) return found;
  }
  return null;
}

export function countTotalContents(days: PlanDay[]): number {
  return days.reduce((sum, day) => sum + day.contents.length, 0);
}

/** 숙박 일수(1박2일 = 1). `startDate`/`endDate`로 계산합니다. */
function countNights(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

/** "2026년 7월, 1박 2일" 형태. 당일치기는 "당일치기"로 표시합니다. */
export function formatPeriodLabel(startDate: string, endDate: string): string {
  const [year, month] = startDate.split("-");
  const nights = countNights(startDate, endDate);
  const stayLabel = nights === 0 ? "당일치기" : `${nights}박 ${nights + 1}일`;
  return `${year}년 ${Number(month)}월, ${stayLabel}`;
}

/**
 * "1인 5,000원" / 0원이면 "입장료 무료" / 값 자체가 없으면(`null`) "-"
 * (Figma node-id=1761-15499 "error" 상태 — 편집으로 순서·일자가 바뀐 직후처럼
 * 아직 값을 알 수 없는 콘텐츠에 씁니다. api-spec.md 11 참고).
 */
export function formatContentCost(estimatedCost: number | null): string {
  if (estimatedCost === null) return "-";
  if (estimatedCost === 0) return "입장료 무료";
  return `1인 ${estimatedCost.toLocaleString("ko-KR")}원`;
}

export function formatCurrencyAmount(amount: number | null): string | null {
  if (amount === null) return null;
  return `${amount.toLocaleString("ko-KR")}원`;
}
