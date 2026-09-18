/** `GET /api/v1/weather` 응답 (api-spec.md 9-1). */
export interface MonthlyWeather {
  /** 일정 대표 시군구명. */
  locationName: string | null;
  /** 조회 월(1~12). */
  targetMonth: number;
  /** 직전 연도 동일 월 일 최저기온의 평균(℃), 소수점 첫째 자리. */
  averageMinTemp: number | null;
  /** 직전 연도 동일 월 일 최고기온의 평균(℃), 소수점 첫째 자리. */
  averageMaxTemp: number | null;
  /** 직전 연도 동일 월 중 일 강수량 0.1mm 이상인 날의 수. */
  averageRainyDays: number;
  /** 직전 연도 동일 월의 누적강수량(mm), 소수점 첫째 자리. */
  monthlyPrecipitation: number | null;
  /** 레거시 집계 연도 수, 고정값 1. */
  historicalYears: number;
  /** 요청 시군구에 대응하는 관측소명. */
  stationName: string;
  /** 산출 기준 설명("직전 연도 동일 월 관측값"). */
  description: string;
}

export interface MonthlyWeatherParams {
  lDongSignguCd: string;
  /** `YYYY-MM`. */
  visitMonth: string;
}
