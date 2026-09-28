import { STAY_TYPE_OPTIONS } from "./search-options";
import type { StayType } from "./types";

const MAX_DISPLAY_PEOPLE_COUNT = 50;

const STAY_TYPE_LABEL = Object.fromEntries(
  STAY_TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<StayType, string>;

/** `2026-08` → `2026년 8월` */
export function formatMonthLabel(month: string) {
  const [year, monthIndex] = month.split("-");
  return `${year}년 ${Number(monthIndex)}월`;
}

export function getDateLabel(month: string | null, stayType: StayType | null) {
  if (month === null) return "언제 떠나시나요?";

  return [formatMonthLabel(month), stayType ? STAY_TYPE_LABEL[stayType] : null]
    .filter(Boolean)
    .join(" · ");
}

export function getPeopleLabel(peopleCount: number | null) {
  if (peopleCount === null) return "몇 명이 떠나시나요?";

  return `${peopleCount > MAX_DISPLAY_PEOPLE_COUNT ? `${MAX_DISPLAY_PEOPLE_COUNT}+` : peopleCount}명`;
}
