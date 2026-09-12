/**
 * "2026년 7월, 1박 2일" 형태. 당일치기는 "당일치기"로 표시합니다.
 *
 * `visitMonth`는 백엔드 형식 그대로 구분자 없는 `YYYYMM`(예: `202608`)입니다 —
 * `"-"` 등으로 split하면 안 됩니다. `stayDays`는 체류 **일수**(1박2일이면 `2`)라
 * 박 수는 `stayDays - 1`, 총 일수는 `stayDays` 그대로입니다(추가로 1을 더하지
 * 않음 — 과거 이 자리에 `stayDays + 1`로 하루 더 계산하는 버그가 있었습니다).
 */
export function formatPeriodLabel(
  visitMonth: string,
  stayDays: number,
): string {
  const year = visitMonth.slice(0, 4);
  const month = visitMonth.slice(4, 6);

  const stayLabel =
    stayDays === 1 ? "당일치기" : `${stayDays - 1}박 ${stayDays}일`;
  return `${year}년 ${Number(month)}월, ${stayLabel}`;
}
