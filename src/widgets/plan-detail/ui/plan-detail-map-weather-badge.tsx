"use client";

import InfoIcon from "@/shared/assets/icons/info.svg?react";
import Umbrella from "@/shared/assets/icons/umbrella_1.svg?react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { useMonthlyWeather } from "@/entities/weather/api/weather-queries";

interface Props {
  /** 일정 대표 시군구(1일차 첫 콘텐츠 기준). 없으면 조회하지 않습니다. */
  lDongSignguCd: string | null;
  /** `YYYY-MM`. */
  visitMonth: string;
}

/**
 * 지도 좌측 하단 날씨 참고 배지(Figma node-id=2008-17617). 로딩 중이거나
 * 조회 실패(관측소 매핑 없음 등 503)면 조용히 숨깁니다 — 참고 정보라 별도
 * 에러 UI 없이 "표시할 게 있을 때만 보이는" 지도 컨트롤로 취급합니다.
 *
 * 우산 아이콘은 프로젝트 전용 SVG가 아직 없어 `lucide-react`의 `Umbrella`로
 * 임시 대체했습니다 — 디자인팀이 커스텀 SVG를 주면 `info.svg`처럼 asset만
 * 교체하면 됩니다.
 */
export function PlanDetailMapWeatherBadge({
  lDongSignguCd,
  visitMonth,
}: Props) {
  const { data: weather } = useMonthlyWeather(
    lDongSignguCd ? { lDongSignguCd, visitMonth } : null,
  );

  if (!weather) return null;

  return (
    <div className="absolute bottom-5 left-5 z-30 flex flex-col items-start gap-1 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-md">
      <div className="text-body-small-bold flex items-center gap-1 text-zinc-900">
        이 지역의 {weather.targetMonth}월 평균 기후
        <Tooltip>
          <TooltipTrigger className="inline-flex">
            <InfoIcon className="size-4 text-zinc-400" />
          </TooltipTrigger>
          <TooltipContent>직전 연도 동일 월 관측값 기준입니다</TooltipContent>
        </Tooltip>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-body-medium-bold flex items-center">
          <span className="text-blue-600">
            {weather.averageMinTemp != null
              ? `${weather.averageMinTemp}°`
              : "-"}
          </span>
          <span className="text-body-small px-1 font-normal text-zinc-300">
            /
          </span>
          <span className="text-red-600">
            {weather.averageMaxTemp != null
              ? `${weather.averageMaxTemp}°`
              : "-"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Umbrella className="size-5 text-zinc-400 [&_path]:fill-zinc-400" />
          <span className="text-body-medium-bold text-zinc-800">
            {weather.averageRainyDays}일
          </span>
          <span className="text-body-small text-zinc-400">/ 월</span>
        </div>
      </div>
    </div>
  );
}
