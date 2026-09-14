/**
 * 0원이면 "입장료 무료" / 값 자체가 없으면(`null`) "-"
 * (Figma node-id=1761-15499 "error" 상태 — 편집으로 순서·일자가 바뀐 직후처럼
 * 아직 값을 알 수 없는 콘텐츠에 씁니다. api-spec.md 11 참고).
 *
 * `entities/tourism-content`(관광 콘텐츠 카드)와 `widgets/plan-detail`(일정 콘텐츠
 * 카드) 양쪽에서 같은 0원·null 처리를 써서 `shared`에 둡니다 — entities는 widgets를
 * import할 수 없어(FSD 단방향 규칙) 원래 위치(`plan-detail-helpers.ts`)에 그대로
 * 둘 수 없었습니다.
 *
 * ⚠️ **두 문맥의 `estimatedCost`는 단위가 다릅니다** — 예전엔 이 함수 하나가 항상
 * `"1인 {금액}원"`으로 표시했는데, 아래처럼 실제로는 서로 다른 값이라 한쪽엔 틀린
 * 라벨이었습니다(2026-09-14 발견, 무료(0)만 반환하던 mock이 실제 요금을 반환하게
 * 되면서 드러남):
 * - `TourismContentSummary.estimatedCost`(api-spec.md 1) = "관광타입 기본 정책
 *   기준 **1인** 예상 비용" → {@link formatContentCost}
 * - `PlanContent.estimatedCost`(api-spec.md 7) = "유형별 기본값에 **수량(참가인원
 *   또는 객실 수)을 곱한**" 총액 → {@link formatTotalContentCost}
 */
function formatOrNull(
  estimatedCost: number | null,
  formatPositive: (amount: number) => string,
): string {
  if (estimatedCost === null) return "-";
  if (estimatedCost === 0) return "입장료 무료";
  return formatPositive(estimatedCost);
}

/** 관광 콘텐츠 카드 전용 — `estimatedCost`가 1인 기준 단가입니다. */
export function formatContentCost(estimatedCost: number | null): string {
  return formatOrNull(
    estimatedCost,
    (amount) => `1인 ${amount.toLocaleString("ko-KR")}원`,
  );
}

/**
 * 일정 콘텐츠 카드 전용 — `estimatedCost`가 이미 참가인원(숙박은 객실 수)을 곱한
 * 총액이라 "1인"을 붙이지 않고, 1인 단가로 오해하지 않도록 "총"을 붙입니다.
 */
export function formatTotalContentCost(estimatedCost: number | null): string {
  return formatOrNull(
    estimatedCost,
    (amount) => `총 ${amount.toLocaleString("ko-KR")}원`,
  );
}
