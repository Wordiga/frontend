/**
 * 1인 예상 금액을 "1인 {금액}원"으로 표시 — 0원이면 "입장료 무료", 값 자체가
 * 없으면(`null`, 예: `cost` 필드 도입 이전의 레거시 데이터) "-".
 *
 * `entities/tourism-content`(관광 콘텐츠 카드, `TourismContentSummary.estimatedCost`)와
 * `widgets/plan-detail`(일정 콘텐츠 카드, `PlanContent.cost?.perPersonShare`) 양쪽에서
 * 같은 처리를 써서 `shared`에 둡니다 — entities는 widgets를 import할 수 없어(FSD
 * 단방향 규칙) 원래 위치(`plan-detail-helpers.ts`)에 그대로 둘 수 없었습니다.
 */
function formatOrNull(
  estimatedCost: number | null,
  formatPositive: (amount: number) => string,
): string {
  if (estimatedCost === null) return "-";
  if (estimatedCost === 0) return "입장료 무료";
  return formatPositive(estimatedCost);
}

export function formatContentCost(estimatedCost: number | null): string {
  return formatOrNull(
    estimatedCost,
    (amount) => `1인 ${amount.toLocaleString("ko-KR")}원`,
  );
}
