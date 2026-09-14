import { mockDelay } from "@/shared/api/mock/mock-delay";
import { SIGUNGU_LIST } from "@/shared/api/mock/tourism-catalog";

/**
 * 🔴 임시 목 데이터 — 백엔드 전체 목 모드 (docs/problem/backend-full-mock-mode.md)
 *
 * `GET /api/v1/weather`(2026-09-10 신설, backend `WeatherController`/
 * `MonthlyWeatherResponse`)는 이 화면을 부르는 프론트 코드가 아직 없어(화면 없음)
 * 어떤 `*-api.ts`에도 연결돼 있지 않습니다. `docs/problem/backend-full-mock-mode.md`가
 * 안내하는 "화면 없이 미리 준비만 해두는" 패턴(예전 `future-plans-mock.ts`)을 따라
 * 함수만 여기 준비해뒀습니다 — 날씨 화면을 만들 때 적절한 `entities/`(또는
 * `features/`) 슬라이스로 옮기고 `env.useMockApi` 분기를 새 `weather-api.ts`에
 * 연결하세요.
 *
 * 응답 모양은 `PlanWeatherResponse`(`locationName`/`targetMonth`/`averageMinTemp`/
 * `averageMaxTemp`/`averageRainyDays`/`monthlyPrecipitation`/`historicalYears`/
 * `stationName`/`basis`) 그대로입니다.
 *
 * 이 목은 `SIGUNGU_LIST`(= `GET /api/v1/tourism/contents/sigungu` 목이 실제로
 * 돌려주는 코드)를 기준으로 관측소를 매핑합니다. 행정안전부 공개 법정동코드 +
 * 백엔드 자체 유닛테스트 데이터로 대조한 결과(TourAPI 할당량과 무관하게 검증
 * 가능, 2026-09-14), 시(市) 8곳(130~270)은 `SIGUNGU_LIST`가 원래도 실제 코드와
 * 일치했고, 군(郡) 7곳은 실제 코드(710/760/770/790/800/810/825)가 아니라 가짜
 * 순번(310~430)을 쓰고 있어서 `tourism-catalog.ts`와 함께 실제 코드로 고쳤습니다.
 * 반대로 백엔드 `MonthlyWeatherService.ASOS_STATION_BY_SIGUNGU_CODE`는 천안시
 * 동남구·서북구(131/133) 2곳을 뺀 나머지 코드·주석이 전부 어긋나 있어(군 7곳은
 * 맵에 없음) 화면을 연결하면 대부분 지역에서 503이 날 가능성이 높습니다 — 이건
 * mock이 아니라 백엔드 쪽 문제라 여기서 고치지 않았습니다 →
 * `docs/checklist/backend-pending.md` A-11 참고.
 */

interface MockWeatherResponse {
  locationName: string | null;
  targetMonth: number;
  averageMinTemp: number;
  averageMaxTemp: number;
  averageRainyDays: number;
  monthlyPrecipitation: number;
  historicalYears: number;
  stationName: string;
  basis: string;
}

/** 충남 인근 ASOS 관측소 월평균 기후 — 실제 기상청 평년값과 비슷한 수준으로만 흉내 냅니다. */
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
 * 실 API처럼 매핑되는 관측소가 없으면 `null`을 돌려줍니다 — 화면을 연결할 때
 * `WeatherController`처럼 이 경우 503(`"지역의 날씨를 조회할 수 없습니다."`)로
 * 처리하세요.
 */
export function getMockWeather(
  lDongSignguCd: string,
  visitMonth: string,
): Promise<MockWeatherResponse | null> {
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
    historicalYears: 5,
    stationName: station.name,
    basis: "ASOS_HISTORICAL_MONTHLY_AVERAGE",
  });
}
