/**
 * "2026년 7월, 1박 2일" 형태. 당일치기는 "당일치기"로 표시합니다.
 *
 * `visitMonth`는 백엔드 형식 `YYYY-MM`(예: `2026-08`)입니다. **2026-09-10~12
 * 사이 백엔드가 구분자 없는 `YYYYMM`으로 잠깐 바꿨다가, 같은 날(09-12) 병합된
 * PR #47에서 다시 `YYYY-MM`으로 되돌렸습니다** — 형식이 두 번 바뀌었으니 다음에
 * 또 바뀔 수 있다는 점을 염두에 두고, 백엔드 응답을 실제로 확인한 뒤 이 파싱을
 * 고치세요 (docs/issue/2026-09-12-backend-pr47-review.md 참고).
 *
 * `stayDays`는 체류 **일수**(1박2일이면 `2`)라 박 수는 `stayDays - 1`, 총
 * 일수는 `stayDays` 그대로입니다(추가로 1을 더하지 않음 — 과거 이 자리에
 * `stayDays + 1`로 하루 더 계산하는 버그가 있었습니다).
 */
export function formatPeriodLabel(
  visitMonth: string,
  stayDays: number,
): string {
  const [year, month] = visitMonth.split("-");

  const stayLabel =
    stayDays === 1 ? "당일치기" : `${stayDays - 1}박 ${stayDays}일`;
  return `${year}년 ${Number(month)}월, ${stayLabel}`;
}
