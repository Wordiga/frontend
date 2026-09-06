# 목 API 참고 (Mock API Reference)

`NEXT_PUBLIC_USE_MOCK_API=true`일 때 실제로 응답하는 요청과 응답 예시입니다. 배경·전체 목록·되돌리는
법은 [problem/backend-full-mock-mode.md](problem/backend-full-mock-mode.md) 참고. 백엔드
`backend/docs/api-spec.md`와 같은 순서로 정리했고, **예시 값은 매 호출마다 계산돼 실제 값과 다를 수
있습니다**(표만 참고).

## 연결된 목 — 화면이 실제로 호출함

| Method | Path                                      | 구현 위치                                              |
| ------ | ----------------------------------------- | ------------------------------------------------------ |
| GET    | `/api/v1/tourism/contents`                | `entities/tourism-content/api/tourism-content-mock.ts` |
| GET    | `/api/v1/tourism/contents/{contentId}`    | 〃                                                     |
| GET    | `/api/v1/tourism/contents/sigungu`        | 〃                                                     |
| GET    | `/oauth2/authorization/{provider}` (대체) | `features/auth-login/model/use-oauth.ts`               |
| GET    | `/api/v1/me`                              | `entities/auth/api/auth-mock.ts`                       |
| POST   | `/api/v1/wishes`                          | `entities/wish/api/wish-mock.ts`                       |
| DELETE | `/api/v1/wishes`                          | 〃                                                     |
| GET    | `/api/v1/wishes`                          | 〃                                                     |
| GET    | `/api/v1/wishes/{folderName}`             | 〃                                                     |
| POST   | `/api/v1/plans/generate`                  | `features/generate-plan/api/generate-plan-mock.ts`     |
| DELETE | `/api/v1/me`                              | `features/delete-account/api/delete-account-mock.ts`   |

---

### `GET /api/v1/tourism/contents`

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
        "...": "SatisfactionScoreComponent 4종"
      },
      "isWished": true
    }
  ],
  "page": 0,
  "size": 20,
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
  "satisfaction": { "totalScore": 72, "...": "..." }
}
```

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
  "createdAt": "2026-09-06T14:40:34.423Z"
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

```json
{
  "planId": 1000,
  "scheduleId": 10001,
  "title": "아산시 1001",
  "startDate": "2026-10-01",
  "endDate": "2026-10-01",
  "participantCount": 10,
  "estimatedBudget": {
    "totalAmount": 400000,
    "perPersonAmount": 40000,
    "currency": "KRW",
    "breakdown": { "accommodation": 0, "food": 150000, "activity": 50000 }
  },
  "days": [
    {
      "dayNumber": 1,
      "date": "2026-10-01",
      "contents": [
        {
          "sequence": 1,
          "contentId": "mock-52",
          "title": "예산 전통시장 6호점",
          "startTime": "09:00",
          "endTime": "10:30",
          "travelTimeMinutes": null,
          "estimatedCost": 0
        }
      ]
    }
  ],
  "createdAt": "2026-09-06T14:41:08",
  "updatedAt": "2026-09-06T14:41:08"
}
```

선택 콘텐츠를 날짜 수만큼 균등 분배해 09:00부터 순서대로 배치만 합니다(동선 최적화 없음). 제목 생략
시 백엔드 규칙(`{시군구} {MMdd}`)을 그대로 재현합니다. 생성 결과는 `localStorage`(`wordiga-mock-plans`)에
저장돼 아래 "내 일정" 목 데이터가 그대로 읽습니다.

### `DELETE /api/v1/me` (회원탈퇴)

본문 없는 성공 응답. 위시·일정 `localStorage`를 같이 비웁니다(토큰 삭제는 안 함 — 실 API와 동일하게
호출부 책임).

---

## 준비만 된 목 — 아직 화면이 없어 미연결

Figma 목업도 프론트 코드도 없는 "내 일정"·"AI 제안서" 화면용으로, `api-spec.md` 기준 목 데이터
함수만 만들어뒀습니다. 어떤 화면도 import하지 않는 대기 상태입니다.

| Method | Path                                            | 구현 위치                              |
| ------ | ----------------------------------------------- | -------------------------------------- |
| GET    | `/api/v1/tourism/categories`                    | `shared/api/mock/future-plans-mock.ts` |
| GET    | `/api/v1/plans`                                 | 〃                                     |
| GET    | `/api/v1/plans/{planId}`                        | 〃                                     |
| PATCH  | `/api/v1/plans/{planId}`                        | 〃                                     |
| PUT    | `/api/v1/plans/{planId}/contents`               | 〃                                     |
| DELETE | `/api/v1/plans/{planId}`                        | 〃                                     |
| POST   | `/api/v1/plans/{planId}/proposals`              | 〃                                     |
| GET    | `/api/v1/plans/{planId}/proposals`              | 〃                                     |
| DELETE | `/api/v1/plans/{planId}/proposals/{proposalId}` | 〃                                     |

화면을 만들 때 이 파일의 함수를 알맞은 위치(`entities/plan` 등)로 옮기고 `env.useMockApi` 분기를
새 `*-api.ts`에 연결하세요. `plans` 목록·상세는 이미 `POST /plans/generate` 목이 저장한 데이터
(`shared/api/mock/plan-store.ts`)를 그대로 읽습니다.
