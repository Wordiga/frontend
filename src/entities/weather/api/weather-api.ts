import { ApiError } from "@/shared/api/api-error";
import { api } from "@/shared/api/instance";
import { env } from "@/shared/config/env";

import type { MonthlyWeather, MonthlyWeatherParams } from "../model/types";

// ⚠️ [임시] 백엔드 전체 목 모드 동안만 쓰는 임시 경로입니다.
// 복구되면 `.env`의 NEXT_PUBLIC_USE_MOCK_API를 지우면 되고,
// 완전히 걷어낼 때는 이 import와 아래 분기를 지우세요.
// → docs/problem/backend-full-mock-mode.md
import { getMockWeather } from "./weather-mock";

/**
 * 지역·방문 월 기준 월평균 기후 조회 (api-spec.md 9-1)
 *
 * `GET /api/v1/weather` — 인증 불필요. 관측소 매핑이나 관측값이 없으면 백엔드가
 * 503을 던지므로(`WeatherController`), mock도 같은 계약을 맞춰 `null`이면 여기서
 * 직접 503 `ApiError`를 던집니다 — 호출부가 mock/실 API 모드 상관없이 `isError`만
 * 보면 되게 하려는 의도입니다.
 */
export async function getMonthlyWeather({
  lDongSignguCd,
  visitMonth,
}: MonthlyWeatherParams): Promise<MonthlyWeather> {
  if (env.useMockApi) {
    const mock = await getMockWeather(lDongSignguCd, visitMonth);
    if (!mock) {
      throw new ApiError(503, "지역의 날씨를 조회할 수 없습니다.");
    }
    return mock;
  }

  return api.get<MonthlyWeather>("/api/v1/weather", {
    params: { lDongSignguCd, visitMonth },
    auth: false,
  });
}
