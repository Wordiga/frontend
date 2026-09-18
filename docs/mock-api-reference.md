# 목 API 참고 (Mock API Reference)

`NEXT_PUBLIC_USE_MOCK_API=true`일 때 실제로 응답하는 요청과 응답 예시입니다. 배경·전체 목록·되돌리는
법은 [problem/backend-full-mock-mode.md](problem/backend-full-mock-mode.md) 참고. 백엔드
`backend/docs/api-spec.md`와 같은 순서로 정리했고, **예시 값은 매 호출마다 계산돼 실제 값과 다를 수
있습니다**(표만 참고).

> ⚠️ **2026-09-12 갱신**: 백엔드가 2026-09-07 이후 `visitDate`→`visitMonth`, 일정
> `startDate`/`endDate`→`visitMonth`+`stayDays`, 제안서 `previewUrl`/`downloadUrl`→
> `docxUrl`/`pdfUrl` 등을 계약 변경했습니다 —
> [issue/2026-09-12-backend-api-sync.md](issue/2026-09-12-backend-api-sync.md) 참고.
> **mock 코드도 같은 날 이 변경을 전부 반영 완료**했습니다(관련 PR #12는 미완성
> 상태로 닫고 같은 브랜치에 직접 다시 고침 —
> [issue/2026-09-12-pr12-review.md](issue/2026-09-12-pr12-review.md)). 아래 예시는
> 이제 mock 응답과 실제 계약이 일치합니다.
>
> ⚠️ **같은 날 추가 갱신**: `visitMonth` 형식이 몇 시간 뒤 병합된 백엔드 PR #47에서
> `YYYYMM`(구분자 없음) → **`YYYY-MM`(구분자 있음)로 다시 바뀌었습니다.** 아래
> 예시는 이 최신 형식(`YYYY-MM`)으로 갱신했습니다 —
> [issue/2026-09-12-backend-pr47-review.md](issue/2026-09-12-backend-pr47-review.md) 참고.
>
> ⚠️ **2026-09-14 갱신**: 일일호출 한도(1,000트래픽)에 걸려 실 API로 화면을 못 보는
> 동안 목을 실제 응답과 다시 대조해 두 가지를 고쳤습니다.
>
> 1. `POST /api/v1/plans/generate`의 `startTime`/`endTime`이 실제로는 `"09:00"`이
>    아니라 **`"09:00:00"`(초 단위 고정 포함)** 로 옵니다 — `LocalTime` 필드를
>    Jackson `ISO_LOCAL_TIME`으로 직렬화하면 초가 0이어도 항상 `:ss`가 붙기
>    때문입니다(실 API 직접 호출로 확인). `generate-plan-mock.ts`의
>    `minutesToClock`을 고쳤습니다.
> 2. `POST /api/v1/wishes`의 `createdAt`이 `LocalDateTime`이라 밀리초·`Z` 없이
>    `"2026-07-28T15:20:00"` 형태여야 하는데, mock이 `toISOString()`을 그대로 써서
>    `".423Z"` 꼬리가 붙어 있었습니다(`wish-mock.ts`, plan 쪽은 이미
>    `.slice(0, 19)`로 맞춰져 있었음). 아래 예시도 갱신했습니다.
>
> ⚠️ **2026-09-18 갱신**: `GET /api/v1/weather`를 `/plans/[planId]` 지도 날씨
> 배지에 연결했습니다. 준비만 해뒀던 `shared/api/mock/weather-mock.ts`를
> `entities/weather/api/weather-mock.ts`로 옮기고(다른 도메인과 같은 3단 구조),
> 필드명 `basis`를 실제 스펙의 `description`으로 맞췄습니다 — 아래 표·예시도
> 갱신했습니다.
> ⚠️ **2026-09-18 갱신**: `GET /api/v1/weather`를 `/plans/[planId]` 지도 날씨
> 배지에 연결했습니다. 준비만 해뒀던 `shared/api/mock/weather-mock.ts`를
> `entities/weather/api/weather-mock.ts`로 옮기고(다른 도메인과 같은 3단 구조),
> 필드명 `basis`를 실제 스펙의 `description`으로 맞췄습니다 — 아래 표·예시도
> 갱신했습니다.

## 연결된 목 — 화면이 실제로 호출함

| Method | Path                                         | 구현 위치                                              |
| ------ | -------------------------------------------- | ------------------------------------------------------ |
| GET    | `/api/v1/tourism/contents`                   | `entities/tourism-content/api/tourism-content-mock.ts` |
| GET    | `/api/v1/tourism/contents/{contentId}`       | 〃                                                     |
| GET    | `/api/v1/tourism/contents/sigungu`           | 〃                                                     |
| GET    | `/oauth2/authorization/{provider}` (대체)    | `features/auth-login/model/use-oauth.ts`               |
| GET    | `/api/v1/me`                                 | `entities/auth/api/auth-mock.ts`                       |
| POST   | `/api/v1/wishes`                             | `entities/wish/api/wish-mock.ts`                       |
| DELETE | `/api/v1/wishes`                             | 〃                                                     |
| GET    | `/api/v1/wishes`                             | 〃                                                     |
| GET    | `/api/v1/wishes/{folderName}`                | 〃                                                     |
| POST   | `/api/v1/plans/generate`                     | `features/generate-plan/api/generate-plan-mock.ts`     |
| GET    | `/api/v1/plans`                              | `entities/plan/api/plan-mock.ts`                       |
| GET    | `/api/v1/plans/{planId}`                     | 〃                                                     |
| GET    | `/api/v1/weather?lDongSignguCd=&visitMonth=` | `entities/weather/api/weather-mock.ts`                 |
| PATCH  | `/api/v1/plans/{planId}`                     | 〃                                                     |
| PUT    | `/api/v1/plans/{planId}/contents`            | 〃                                                     |
| DELETE | `/api/v1/plans/{planId}`                     | 〃                                                     |
| POST   | `/api/v1/plans/{planId}/proposals`           | 〃 (`createMockProposal`)                              |
| DELETE | `/api/v1/plans/{planId}/proposals/{id}`      | 〃                                                     |
| DELETE | `/api/v1/me`                                 | `features/delete-account/api/delete-account-mock.ts`   |

> 이 표는 2026-09-07 "내 일정"/"일정 상세" 화면 작업 때 실제로 연결됐는데 표 갱신이
> 누락돼 있었습니다(2026-09-12 보완). `GET /api/v1/plans/{planId}/proposals`(제안서
> **목록** 조회)는 표에서 뺐습니다 — 백엔드가 이 엔드포인트 자체를 삭제하고 제안서
> 정보를 일정 상세 응답의 `proposal` 필드로 옮겼습니다(위 배너 참고).

---

### `GET /api/v1/tourism/contents`

**실제 계약(2026-09-12 PR #47 기준)**: 쿼리 파라미터 `visitDate`는 폐지되고
**`visitMonth`(`YYYY-MM`, 예: `2026-08`)** 를 씁니다. 응답에는 `totalCount`/`totalPages`가
추가됐고, **`items[].satisfaction`은 목록에서 제거**됐습니다(상세 조회에서만 제공) — 아래
예시의 `satisfaction` 필드는 **mock 전용 잔재**이니 실 API 연동 코드에서 참고하지 마세요.

```json
{
  "items": [
    {
      "contentId": "mock-1",
      "contentTypeId": "12",
      "title": "천안시 상화원",
      "addr1": "충청남도 천안시 목데이터로 1",
      "firstImage": "https://picsum.photos/seed/mock-1/640/480",
      "lDongSignguCd": null,
      "mapx": 127.1139,
      "mapy": 36.8151,
      "categoryName": "관광지",
      "recommendationScore": 67,
      "satisfaction": {
        "totalScore": 72,
        "...": "mock 전용 — 실 API 목록 응답에는 이제 없는 필드(2026-09-12)"
      },
      "isWished": true
    }
  ],
  "page": 0,
  "size": 20,
  "totalCount": 816,
  "totalPages": 41,
  "hasNext": true
}
```

**시군구 17 × 관광타입 8 × 6건 = 816건** 고정 시드(`shared/api/mock/tourism-catalog.ts`)를
`contentTypeId`·`lDongSignguCd`(→ `addr1` 문자열 매칭)·`keyword`로 필터링, `type=SEASONAL`이면
뒤집어서 정렬만 다르게 흉내 냅니다. **모든 시군구가 8개 관광타입 각각 6건씩 가지고 있어**, 일정설계
화면에서 지역 + 테마(탭)를 같이 걸러도 결과가 비어 보이지 않습니다. 대표 이미지는 `picsum.photos`
시드 이미지(`mockImageUrl()`)라 콘텐츠마다 서로 다른 사진이 나옵니다 — 5건 중 1건은 `firstImage: null`로
폴백 확인용으로 비워둡니다.

### `GET /api/v1/tourism/contents/{contentId}`

```json
{
  "common": {
    "contentId": "mock-1",
    "contentTypeId": "12",
    "title": "천안시 상화원",
    "tel": "041-931-9200",
    "homepage": "<a href=\"http://www.sanghwawon.com\">...</a>",
    "addr1": "충청남도 천안시 목데이터로 1",
    "mapx": 127.1139,
    "mapy": 36.8151,
    "overview": "천안시 상화원은(는) 목 데이터로 만든 설명입니다. ...",
    "lDongSignguCd": null
  },
  "details": [],
  "images": [
    {
      "imageUrl": "https://picsum.photos/seed/mock-1-img-0/640/480",
      "imageName": "천안시 상화원 사진 1"
    }
  ],
  "intro": {
    "useTime": "09:00 - 18:00<br>...",
    "restDate": "매주 월요일",
    "...": "관광타입별 필드"
  },
  "satisfaction": {
    "totalScore": 72,
    "reasons": [
      "지역 방문·소비 지수 91점으로 일정과 잘 맞습니다.",
      "예상 방문 쾌적도 88점으로 일정과 잘 맞습니다."
    ],
    "...": "..."
  }
}
```

`satisfaction.reasons`(2026-09-12 추가, 실 API 기준)는 점수가 높은 구성요소 최대 2개를
문장으로 만든 배열입니다. **네 구성요소가 전부 중립값(imputed)이면 빈 배열 `[]`**이 될 수
있으니(`null`이 아님) 렌더링 쪽에서 "빈 배열 = 문구 없음"으로 착각해 안내 문구 자체를
숨기지 않도록 주의하세요 — 실제로 이 실수가 PR #12에서 발견됐습니다
([issue/2026-09-12-pr12-review.md](issue/2026-09-12-pr12-review.md) 🟡6).
쿼리 파라미터도 `visitDate` 대신 `visitMonth`(`YYYY-MM`)를 씁니다(목록과 동일).

사진 1~5장을 콘텐츠마다 다르게 섞어 갤러리 분기(1장/2장/3장+)를 확인합니다. 각 사진도
`{contentId}-img-{순번}`을 시드로 써서 같은 콘텐츠 안에서도 서로 다른 사진이 나옵니다.

### `GET /api/v1/tourism/contents/sigungu`

```json
[
  { "code": "130", "name": "천안시" },
  { "code": "131", "name": "천안시 동남구" }
]
```

17개 고정 목록.

### 로그인 (`GET /oauth2/authorization/{provider}` 대체)

실제 리다이렉트 대신 버튼 클릭 즉시 가짜 토큰을 만들어 콜백 경로로 이동합니다 — API 응답이 아니라
브라우저 이동이라 JSON이 없습니다.

```
클릭 → window.location.href = "/login/callback?token=mock-token.GOOGLE.1799423..."
```

토큰 형식은 `mock-token.{GOOGLE|KAKAO}.{timestamp}`이며, `/api/v1/me` 목이 이 문자열에서 provider를
읽습니다.

### `GET /api/v1/me`

```json
{
  "memberId": 1,
  "email": "mock.google.user@wordiga.test",
  "nickname": "구글 목 사용자",
  "profileImage": null,
  "provider": "GOOGLE"
}
```

### `POST /api/v1/wishes`

```json
{
  "id": 1,
  "contentId": "mock-53",
  "contentTypeId": "39",
  "title": "공주집 6호점",
  "firstImage": "https://tong.visitkorea.or.kr/...jpg",
  "addr1": "충청남도 금산군 목데이터로 53",
  "mapx": 127.4592,
  "mapy": 36.1156,
  "lDongSignguCd": null,
  "sigunguName": "금산군",
  "folderName": "금산군",
  "createdAt": "2026-09-06T14:40:34"
}
```

`localStorage`(`wordiga-mock-wishes`)에 저장돼 새로고침해도 유지되고, 콘텐츠 스냅샷은 관광 콘텐츠와
같은 카탈로그에서 가져옵니다. 이미 등록된 `contentId`면 새로 안 만들고 기존 항목을 그대로 돌려줍니다
(실 API와 동일).

### `DELETE /api/v1/wishes`

본문 없는 성공 응답 (`void`). 조건에 맞는 항목을 `localStorage`에서 제거합니다.

### `GET /api/v1/wishes`

```json
[
  {
    "folderName": "금산군",
    "lDongSignguCd": "310",
    "count": 1,
    "thumbnailUrl": "https://...jpg"
  }
]
```

### `GET /api/v1/wishes/{folderName}`

```json
[
  {
    "id": 1,
    "contentId": "mock-53",
    "title": "공주집 6호점",
    "folderName": "금산군",
    "createdAt": "2026-09-06T14:40:34.423Z",
    "...": "POST 응답과 같은 모양"
  }
]
```

### `POST /api/v1/plans/generate`

**실제 계약(2026-09-12 PR #47 기준)**: 요청·응답 양쪽에서 `startDate`/`endDate`가
완전히 폐지되고 `visitMonth`(`YYYY-MM`, 필수) + `stayDays`(1~3, 필수)로 대체됐습니다.
`days[].date`도 함께 사라졌습니다(시작일이 없으니 일자별 실제 날짜를 계산할 수 없음) —
`days[].dayNumber`만 남습니다. 제목 자동 생성 규칙도 `{시군구} {MMdd}`에서
`{시군구} {yy년 MM월}`로 바뀌었습니다. `estimatedBudget.breakdown`도 카테고리별
**1인** 금액으로 바뀌었습니다(이전엔 참가 인원 전체 합계). 상세는
[issue/2026-09-12-backend-api-sync.md](issue/2026-09-12-backend-api-sync.md) 5번,
`visitMonth` 형식 정정은
[issue/2026-09-12-backend-pr47-review.md](issue/2026-09-12-backend-pr47-review.md) 참고.

아래는 `generate-plan-mock.ts`가 실제로 돌려주는 모양입니다(2026-09-12 반영 완료):

```json
{
  "planId": 1000,
  "scheduleId": 10001,
  "title": "아산시 26년 10월",
  "visitMonth": "2026-10",
  "stayDays": 1,
  "participantCount": 10,
  "estimatedBudget": {
    "totalAmount": 400000,
    "perPersonAmount": 40000,
    "currency": "KRW",
    "breakdown": { "accommodation": 0, "food": 15000, "activity": 5000 }
  },
  "proposal": null,
  "days": [
    {
      "dayNumber": 1,
      "contents": [
        {
          "sequence": 1,
          "contentId": "mock-52",
          "title": "예산 전통시장 6호점",
          "startTime": "09:00:00",
          "endTime": "10:30:00",
          "travelTimeMinutes": null,
          "estimatedCost": 0,
          "thumbnailUrl": "https://picsum.photos/seed/mock-52/640/480"
        }
      ]
    }
  ],
  "createdAt": "2026-09-06T14:41:08",
  "updatedAt": "2026-09-06T14:41:08"
}
```

선택 콘텐츠를 날짜 수만큼 균등 분배해 09:00부터 순서대로 배치만 합니다(동선 최적화 없음). 생성 결과는
`localStorage`(`wordiga-mock-plans`)에 저장돼 아래 "내 일정" 목 데이터가 그대로 읽습니다.

### `POST /api/v1/plans/{planId}/proposals` (AI 제안서 생성)

**실제 계약(2026-09-12 기준)**: 요청 본문이 완전히 사라졌습니다(`proposalTitle`/
`organizationName`/`purpose`/`additionalRequest` 전부 제거 — 본문 없이 호출). 응답
필드도 `previewUrl`/`downloadUrl` → `docxUrl`/`pdfUrl`(nullable)로 개명됐고, 일정
하나당 제안서 1개만 유지됩니다(다시 생성하면 교체). 목표 모양:

```json
{
  "proposalId": 15,
  "planId": 77,
  "fileName": "아산시 26년 10월 제안서.docx",
  "fileSize": 152340,
  "docxUrl": "about:blank",
  "pdfUrl": "about:blank",
  "createdAt": "2026-09-06T14:41:08",
  "expiresAt": "2026-10-06T14:41:08"
}
```

목 모드에서는 실제 DOCX/PDF를 만들지 않고 `docxUrl`/`pdfUrl` 둘 다 `"about:blank"`
placeholder를 씁니다(`docx-preview` 검증용 대체 경로는
[plan-detail-handoff.md](plan-detail-handoff.md) 참고). `createMockProposal`이 만든
결과는 대상 일정의 `proposal` 필드에 저장되어 `GET /api/v1/plans/{planId}` 응답에
그대로 실립니다 — 별도의 "제안서 목록" 목은 없습니다(실 API에도 없음).

### `DELETE /api/v1/me` (회원탈퇴)

본문 없는 성공 응답. 위시·일정 `localStorage`를 같이 비웁니다(토큰 삭제는 안 함 — 실 API와 동일하게
호출부 책임).

---

### `GET /api/v1/weather?lDongSignguCd=&visitMonth=`

2026-09-10 신설된 공개 엔드포인트(관광 콘텐츠 상세의 `monthlyWeather`가 여기로
분리됨). **2026-09-18, `/plans/[planId]` 지도 좌측 하단 날씨 배지에 연결**했습니다
— `entities/weather/api/weather-mock.ts`의 `getMockWeather(lDongSignguCd,
visitMonth)`(다른 도메인과 같은 3단 구조: `model/types.ts` → `api/weather-api.ts`
→ `api/weather-queries.ts`).
분리됨). **2026-09-18, `/plans/[planId]` 지도 좌측 하단 날씨 배지에 연결**했습니다
— `entities/weather/api/weather-mock.ts`의 `getMockWeather(lDongSignguCd,
visitMonth)`(다른 도메인과 같은 3단 구조: `model/types.ts` → `api/weather-api.ts`
→ `api/weather-queries.ts`).

```json
{
  "locationName": "아산시",
  "targetMonth": 10,
  "averageMinTemp": 10.6,
  "averageMaxTemp": 21.1,
  "averageRainyDays": 6,
  "monthlyPrecipitation": 55,
  "historicalYears": 1,
  "historicalYears": 1,
  "stationName": "천안",
  "description": "직전 연도 동일 월 관측값"
  "description": "직전 연도 동일 월 관측값"
}
```

매핑되는 관측소가 없으면 mock이 `null`을 돌려주고, `weather-api.ts`가 이걸 실
API(`WeatherController`)와 동일한 503(`"지역의 날씨를 조회할 수 없습니다."`)으로
바꿔 던집니다 — 화면(`plan-detail-map-weather-badge.tsx`)은 mock/실 API 모드
상관없이 `isError`만 보고 조용히 숨깁니다.
매핑되는 관측소가 없으면 mock이 `null`을 돌려주고, `weather-api.ts`가 이걸 실
API(`WeatherController`)와 동일한 503(`"지역의 날씨를 조회할 수 없습니다."`)으로
바꿔 던집니다 — 화면(`plan-detail-map-weather-badge.tsx`)은 mock/실 API 모드
상관없이 `isError`만 보고 조용히 숨깁니다.

✅ **시군구 코드 체계 검증 완료(2026-09-14)**: 이 `SIGUNGU_LIST`는 mock 모드에서만
쓰이는 프론트 전용 하드코딩입니다 — 실 API 연동 시에는 `GET /api/v1/tourism/
contents/sigungu` 응답을 그대로 쓰고 코드를 하드코딩하지 않습니다
(`entities/tourism-content/api/tourism-content-api.ts`). 행정안전부 공개
법정동코드(TourAPI 할당량과 무관하게 웹에서 대조 가능) + 백엔드 자체 유닛테스트
데이터로 대조한 결과, **시(市) 8곳(천안·공주·보령·아산·서산·논산·계룡·당진, 130~270)은
`SIGUNGU_LIST`가 원래도 실제 법정동코드와 일치**했지만, **군(郡) 7곳(금산·부여·
서천·청양·홍성·예산·태안)은 실제 코드(710/760/770/790/800/810/825)가 아니라
"20씩 증가"하는 가짜 순번(310~430)을 쓰고 있어서 이번에 실제 코드로 고쳤습니다**
(`tourism-catalog.ts`).

⚠️ **2026-09-18 재확인 — [checklist/backend-pending.md](checklist/backend-pending.md)
A-11("백엔드 `ASOS_STATION_BY_SIGUNGU_CODE`가 시/군 다수 지역에서 실제
법정동코드와 안 맞음")이 이제는 해결된 것으로 보입니다.** 이 화면을 연결하며
`backend/src/main/java/com/wordiga/tourism/service/MonthlyWeatherService.java`의
`STATION_BY_SIGUNGU_CODE`를 다시 직접 읽어보니 시(市) 8곳·군(郡) 7곳 17개 코드가
전부 위 `SIGUNGU_LIST`와 일치했습니다(A-11 작성 당시와 달리 군 지역도 전부 맵에
있음). 실 API로 전환할 때 실제로 503 없이 전 지역이 되는지 한 번 더 확인하고,
맞으면 A-11 체크리스트 항목을 해결 처리하세요.
(`tourism-catalog.ts`).

⚠️ **2026-09-18 재확인 — [checklist/backend-pending.md](checklist/backend-pending.md)
A-11("백엔드 `ASOS_STATION_BY_SIGUNGU_CODE`가 시/군 다수 지역에서 실제
법정동코드와 안 맞음")이 이제는 해결된 것으로 보입니다.** 이 화면을 연결하며
`backend/src/main/java/com/wordiga/tourism/service/MonthlyWeatherService.java`의
`STATION_BY_SIGUNGU_CODE`를 다시 직접 읽어보니 시(市) 8곳·군(郡) 7곳 17개 코드가
전부 위 `SIGUNGU_LIST`와 일치했습니다(A-11 작성 당시와 달리 군 지역도 전부 맵에
있음). 실 API로 전환할 때 실제로 503 없이 전 지역이 되는지 한 번 더 확인하고,
맞으면 A-11 체크리스트 항목을 해결 처리하세요.

> 이전에 이 절에 있던 "준비만 된 목"(옛 `shared/api/mock/future-plans-mock.ts`) 표는
> 2026-09-07 "내 일정"/"일정 상세" 화면이 실제로 만들어지면서 전부 위 "연결된 목"
> 표로 이동했고 파일 자체도 삭제됐습니다 — 표만 갱신이 누락돼 있던 걸 2026-09-12에
> 정리했습니다.
