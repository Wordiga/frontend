/** 숙박 일수(1박2일 = 1). `startDate`/`endDate`로 계산합니다. */
function countNights(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

/** "2026년 7월, 1박 2일" 형태. 당일치기는 "당일치기"로 표시합니다. */
// export function formatPeriodLabel(startDate: string, endDate: string): string {
//   const [year, month] = startDate?.split("-");
//   const nights = countNights(startDate, endDate);
//
//   const stayLabel = nights === 0 ? "당일치기" : `${nights}박 ${nights + 1}일`;
//   return `${year}년 ${Number(month)}월, ${stayLabel}`;
// }

export function formatPeriodLabel(
  visitMonth: string,
  stayDays: number,
): string {
  const [year, month] = visitMonth.split("-");

  const stayLabel =
    stayDays === 1 ? "당일치기" : `${stayDays - 1}박 ${stayDays + 1}일`;
  return `${year}년 ${Number(month)}월, ${stayLabel}`;
}
