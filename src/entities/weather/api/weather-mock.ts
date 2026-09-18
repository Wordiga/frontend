import { mockDelay } from "@/shared/api/mock/mock-delay";
import { SIGUNGU_LIST } from "@/shared/api/mock/tourism-catalog";

import type { MonthlyWeather } from "../model/types";

/**
 * 충남 인근 ASOS 관측소 월평균 기후 — 실제 기상청 평년값과 비슷한 수준으로만 흉내 냅니다.
 */
const MONTHLY_CLIMATE: Record<
  number,
  { min: number; max: number; rainyDays: number; precipitation: number }
> = {
  1: { min: -6.0, max: 3.0, rainyDays: 4, precipitation: 22 },
  2: { min: -3.5, max: 6.2, rainyDays: 5, precipitation: 28 },
  3: { min: 1.6, max: 12.4, rainyDays: 6, precipitation: 45 },
  4: { min: 7.8, max: 19.0, rainyDays: 7, precipitation: 75 },
  5: { min: 13.2, max: 24.1, rainyDays: 8, precipitation: 95 },
  6: { min: 18.6, max: 27.6, rainyDays: 10, precipitation: 135 },
  7: { min: 22.7, max: 29.4, rainyDays: 15, precipitation: 320 },
  8: { min: 23.1, max: 30.6, rainyDays: 13, precipitation: 280 },
  9: { min: 17.4, max: 26.8, rainyDays: 8, precipitation: 140 },
  10: { min: 10.1, max: 20.6, rainyDays: 6, precipitation: 55 },
  11: { min: 3.2, max: 13.2, rainyDays: 6, precipitation: 48 },
  12: { min: -3.1, max: 5.6, rainyDays: 5, precipitation: 26 },
};

/**
 * 시군구 코드 → 가장 가까운 관측소. `offset`은 해안(서산·보령·태안 등, 완만한
 * 일교차)·내륙(천안·부여·금산 등, 큰 일교차)의 체감 차이만 살짝 흉내 냅니다.
 */
const STATION_BY_SIGUNGU_CODE: Record<
  string,
  { name: string; offset: number }
> = {
  "130": { name: "천안", offset: -0.5 },
  "131": { name: "천안", offset: -0.5 },
  "133": { name: "천안", offset: -0.5 },
  "150": { name: "부여", offset: -0.3 },
  "180": { name: "보령", offset: 0.5 },
  "200": { name: "천안", offset: -0.5 },
  "210": { name: "서산", offset: 0.5 },
  "230": { name: "부여", offset: -0.3 },
  "250": { name: "부여", offset: -0.3 },
  "270": { name: "서산", offset: 0.5 },
  "710": { name: "금산", offset: -0.6 },
  "760": { name: "부여", offset: -0.3 },
  "770": { name: "보령", offset: 0.5 },
  "790": { name: "부여", offset: -0.3 },
  "800": { name: "서산", offset: 0.5 },
  "810": { name: "서산", offset: 0.5 },
  "825": { name: "보령", offset: 0.7 },
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * `GET /api/v1/weather?lDongSignguCd=&visitMonth=` 목.
 *
 * 실 API처럼 매핑되는 관측소가 없으면 `null`을 돌려줍니다 — 호출부(`weather-api.ts`)가
 * `WeatherController`처럼 이 경우 503으로 맞춰서 던집니다.
 */
export function getMockWeather(
  lDongSignguCd: string,
  visitMonth: string,
): Promise<MonthlyWeather | null> {
  const station = STATION_BY_SIGUNGU_CODE[lDongSignguCd];
  if (!station) return mockDelay(null);

  const month = Number(visitMonth.split("-")[1]);
  const climate = MONTHLY_CLIMATE[month];
  if (!climate) return mockDelay(null);

  const locationName =
    SIGUNGU_LIST.find((area) => area.code === lDongSignguCd)?.name ?? null;

  return mockDelay({
    locationName,
    targetMonth: month,
    averageMinTemp: round1(climate.min + station.offset),
    averageMaxTemp: round1(climate.max - station.offset),
    averageRainyDays: climate.rainyDays,
    monthlyPrecipitation: climate.precipitation,
    historicalYears: 1,
    stationName: station.name,
    description: "직전 연도 동일 월 관측값",
  });
}
