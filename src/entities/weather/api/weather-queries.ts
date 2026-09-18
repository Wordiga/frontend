import { useQuery } from "@tanstack/react-query";

import type { MonthlyWeatherParams } from "../model/types";

import { getMonthlyWeather } from "./weather-api";

export const weatherKeys = {
  all: ["weather"] as const,
  monthly: (params: MonthlyWeatherParams) =>
    [...weatherKeys.all, params] as const,
};

interface UseMonthlyWeatherOptions {
  enabled?: boolean;
}

/**
 * `params`가 `null`이면 쿼리를 끕니다 — 대표 시군구를 못 구한 경우(예: 콘텐츠
 * 없는 일정)를 호출부가 매번 `enabled`로 따로 처리하지 않게 합니다.
 *
 * 503(관측소 매핑 없음)은 "이 지역은 자료 없음"이라는 응답 자체라 재시도할
 * 이유가 없어 `retry: false`로 둡니다.
 */
export function useMonthlyWeather(
  params: MonthlyWeatherParams | null,
  { enabled = true }: UseMonthlyWeatherOptions = {},
) {
  return useQuery({
    queryKey: weatherKeys.monthly(
      params ?? { lDongSignguCd: "", visitMonth: "" },
    ),
    queryFn: () => getMonthlyWeather(params as MonthlyWeatherParams),
    enabled: enabled && params !== null,
    retry: false,
  });
}
