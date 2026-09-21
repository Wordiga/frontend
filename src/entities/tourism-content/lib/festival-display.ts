import type {
  TourismContentIntro,
  TourismContentSummary,
} from "../model/types";

import { formatCompactDate } from "./intro-display";

/** "근처 축제 정보" 카드 하나 — 이미 화면에 그릴 형태로 가공된 값. */
export interface FestivalCard {
  id: string;
  title: string;
  firstImage: string | null;
  /** "2026.08.22 - 2026.09.06". 시작일이 없으면 `null`. */
  dateLabel: string | null;
  /** `eventPlace` 우선, 없으면 `addr1`로 대체. 둘 다 없으면 `null`. */
  place: string | null;
}

function buildDateLabel(intro: TourismContentIntro | null): string | null {
  const start = intro?.eventStartDate;
  if (!start) return null;

  const end = intro?.eventEndDate;
  return end
    ? `${formatCompactDate(start)} - ${formatCompactDate(end)}`
    : formatCompactDate(start);
}

/**
 * `/festivals` 목록 항목(`summary`)과, 그 콘텐츠의 상세 조회에서 온
 * `intro`(있으면)를 합쳐 카드 하나로 가공합니다. `intro`는 `/festivals` 응답에는
 * 없는 기간·장소 정보를 채우기 위한 것이라 아직 로딩 전이면 `null`일 수 있고,
 * 그동안은 해당 줄이 비어 있는 채로 렌더링됩니다.
 */
export function buildFestivalCard(
  summary: TourismContentSummary,
  intro: TourismContentIntro | null,
): FestivalCard {
  return {
    id: summary.contentId,
    title: summary.title,
    firstImage: summary.firstImage,
    dateLabel: buildDateLabel(intro),
    place: intro?.eventPlace ?? summary.addr1,
  };
}
