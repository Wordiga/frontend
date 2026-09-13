/**
 * "1인 5,000원" / 0원이면 "입장료 무료" / 값 자체가 없으면(`null`) "-"
 * (Figma node-id=1761-15499 "error" 상태 — 편집으로 순서·일자가 바뀐 직후처럼
 * 아직 값을 알 수 없는 콘텐츠에 씁니다. api-spec.md 11 참고).
 *
 * `entities/tourism-content`(관광 콘텐츠 카드)와 `widgets/plan-detail`(일정 콘텐츠
 * 카드) 양쪽에서 같은 문구를 써서 `shared`에 둡니다 — entities는 widgets를
 * import할 수 없어(FSD 단방향 규칙) 원래 위치(`plan-detail-helpers.ts`)에
 * 그대로 둘 수 없었습니다.
 */
export function formatContentCost(estimatedCost: number | null): string {
  if (estimatedCost === null) return "-";
  if (estimatedCost === 0) return "입장료 무료";
  return `1인 ${estimatedCost.toLocaleString("ko-KR")}원`;
}
