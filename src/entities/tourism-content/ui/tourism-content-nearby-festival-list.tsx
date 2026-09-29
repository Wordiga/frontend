"use client";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import LocationIcon from "@/shared/assets/icons/location.svg?react";
import { ImageWithFallback } from "@/shared/ui/image-with-fallback";

import {
  useTourismContentDetails,
  useTourismFestivals,
} from "../api/tourism-content-queries";
import { buildFestivalCard } from "../lib/festival-display";
import type { CodeName } from "../model/types";

interface Props {
  theme: CodeName | null;
  lDongSignguCd: string | null;
  /** 사용자가 실제로 입력한 방문 월만 받습니다 — 없으면 API를 호출하지 않습니다. */
  visitMonth: string | null;
}

/** 한 번에 노출할 최대 개수. */
const NEARBY_FESTIVAL_SIZE = 4;

function FestivalMetaIcon({ icon }: { icon: typeof CalendarIcon }) {
  const Icon = icon;
  return (
    <div className="flex h-4.5 w-4.5 shrink-0 items-center justify-center">
      <Icon className="size-4.5 [&_path]:fill-zinc-400" />
    </div>
  );
}

/**
 * 관광 콘텐츠 상세 모달의 "근처 축제 정보" 섹션 (관광지/체험 테마 전용, 첨부
 * 목업의 노출 정책 참고).
 *
 * `theme`이 `ATTRACTION_EXPERIENCE`이고 `lDongSignguCd`·`visitMonth`가 모두 있을
 * 때만 조회·렌더링합니다 — 셋 중 하나라도 없으면 API를 호출하지 않고 `null`을
 * 반환합니다(`visitMonth`는 백엔드 필수 파라미터라 값 없이 호출하면 안 됩니다).
 *
 * `/festivals` 목록 응답에는 기간·장소가 없어(`TourismContentSummary`와 동일한
 * 모양) 화면에 뜨는 최대 {@link NEARBY_FESTIVAL_SIZE}개 각각의 콘텐츠 상세를
 * 추가로 불러와 `intro.eventStartDate`/`eventEndDate`/`eventPlace`로 채웁니다.
 */
export function TourismContentNearbyFestivalList({
  theme,
  lDongSignguCd,
  visitMonth,
}: Props) {
  const isEligible =
    theme?.code === "ATTRACTION_EXPERIENCE" &&
    Boolean(lDongSignguCd) &&
    Boolean(visitMonth);

  const { data } = useTourismFestivals(
    {
      visitMonth: visitMonth ?? "",
      lDongSignguCd: lDongSignguCd ?? undefined,
      size: NEARBY_FESTIVAL_SIZE,
    },
    { enabled: isEligible },
  );
  const festivals = data?.items ?? [];

  const detailQueries = useTourismContentDetails(
    festivals.map((festival) => festival.contentId),
  );

  if (!isEligible || festivals.length === 0) return null;

  const cards = festivals.map((festival, index) =>
    buildFestivalCard(festival, detailQueries[index]?.data?.intro ?? null),
  );

  return (
    <div className="flex w-full flex-col gap-4 border-t border-zinc-100 pt-4">
      <p className="text-body-large-bold text-zinc-800">근처 축제 정보</p>

      <div className="flex flex-col">
        {cards.map((card) => (
          <div
            key={card.id}
            className="flex items-start justify-between gap-4 border-b border-zinc-100 py-4 first:pt-0 last:border-b-0 last:pb-0"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="text-body-medium-bold text-zinc-800">
                {card.title}
              </p>

              {card.dateLabel && (
                <span className="flex items-center gap-1">
                  <FestivalMetaIcon icon={CalendarIcon} />
                  <span className="text-body-medium text-zinc-800">
                    {card.dateLabel}
                  </span>
                </span>
              )}

              {card.place && (
                <span className="flex items-center gap-1">
                  <FestivalMetaIcon icon={LocationIcon} />
                  <span className="text-body-medium text-zinc-800">
                    {card.place}
                  </span>
                </span>
              )}
            </div>

            <div className="h-20 w-27 shrink-0 overflow-hidden rounded-lg">
              <ImageWithFallback
                sizes="108px"
                src={card.firstImage}
                alt={card.title}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
