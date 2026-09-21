import type { PlanContent, PlanDay } from "@/entities/plan/model/types";

export { formatPeriodLabel } from "@/entities/plan/lib/format-period-label";
export { formatContentCost } from "@/shared/lib/format-content-cost";

/** 숙박(32) 콘텐츠. 헤더의 "숙소" 줄과 편집 모드의 숙소 카드 checkbox 비활성화에 씁니다. */
export const ACCOMMODATION_CONTENT_TYPE_ID = "32";

/**
 * 캠핑(신분류체계 `AC05`) 카테고리 코드. 팀 논의로 캠핑은 일정의 숙소로 지정할 수
 * 없기로 했는데, `GET /tourism/contents/lodgings`(백엔드 PR #53)는 숙박(`32`)
 * 전체를 반환할 뿐 이 카테고리를 뺄 파라미터가 없어 "숙소 변경" 모달에서
 * 클라이언트 측으로 한 번 더 걸러냅니다.
 */
export const CAMPING_CATEGORY_CODE = "AC05";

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

export function formatCurrencyAmount(amount: number | null): string | null {
  if (amount === null) return null;
  return `${amount.toLocaleString("ko-KR")}원`;
}

/** `"09:00"`·`"09:00:00"`(백엔드 `LocalTime`, 초 포함) 모두 `"09시 00분"`로 변환. */
function formatClockLabel(time: string): string {
  const [hours, minutes] = time.split(":");
  return `${hours}시 ${minutes}분`;
}

/**
 * 콘텐츠 카드의 시간대 표시. `startTime`이 없으면 `null`(시간 배지 자체를
 * 생략). `endTime`까지 있으면 "09시 00분 ~ 10시 00분", 없으면 시작 시각만.
 */
export function formatContentTimeRange(
  startTime: string | null,
  endTime: string | null,
): string | null {
  if (!startTime) return null;
  const start = formatClockLabel(startTime);
  return endTime ? `${start} ~ ${formatClockLabel(endTime)}` : start;
}
