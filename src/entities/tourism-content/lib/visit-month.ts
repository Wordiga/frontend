/**
 * 방문 월(`YYYY-MM`, 검색바 `WorkshopSearchCondition.month`)을 목록 조회·표시용으로
 * 정규화합니다. 검색바를 거치지 않고 `/plan`에 직접 진입해 `month`가 아직 없을 때는
 * 오늘 날짜의 월로 대신합니다.
 */
export function resolveVisitMonth(
  month: string | null,
  now: Date = new Date(),
): { code: string; monthNumber: number } {
  if (month) {
    const [, monthPart] = month.split("-");
    return { code: month, monthNumber: Number(monthPart) };
  }

  const year = now.getFullYear();
  const monthNumber = now.getMonth() + 1;
  return {
    code: `${year}-${String(monthNumber).padStart(2, "0")}`,
    monthNumber,
  };
}
