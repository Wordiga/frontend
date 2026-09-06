# 🔴 관광공사 API 장애 — 목 데이터 모드

- **발생·최종 확인**: 2026-09-06
- **상태**: 임시 대응 적용됨. **API가 복구되면 되돌려야 합니다**

---

## 무슨 일인가

관광공사(TourAPI)를 쓸 수 없어 관광 콘텐츠 조회가 전부 실패합니다(30초 타임아웃 → 500).
원인은 파악 중입니다. **카카오·구글 로그인과 카카오지도는 정상**이라 그쪽은 손대지 않았습니다.

관광 콘텐츠가 없으면 일정설계 화면을 만들 수도 확인할 수도 없어서, 프론트에서
자체 목 데이터로 개발을 이어갈 수 있게 스위치를 넣었습니다.

## 켜고 끄는 법

`.env` 한 줄이 전부입니다. **`.env`는 gitignore라 각자 로컬에 직접 넣어야 합니다.**

```
NEXT_PUBLIC_USE_MOCK_TOURISM_API=true
```

- **끄기(= 실 API로 복귀)**: 이 줄을 지우고 dev 서버를 다시 띄우세요.
  `NEXT_PUBLIC_*`은 빌드 타임에 박혀서 **재시작해야 반영됩니다.**
- 값이 `true`가 아니면(줄이 없어도) 실 API를 씁니다 — 기본값이 실 API라 실수로
  목이 배포되는 일은 없습니다.

## 무엇이 목으로 바뀌나

관광 콘텐츠 조회 **3개만** 바뀝니다. 나머지(로그인·위시·일정)는 그대로 백엔드를 씁니다.

| 대상                                       | 실제                          |
| ------------------------------------------ | ----------------------------- |
| `GET /api/v1/tourism/contents`             | `getMockTourismContentList`   |
| `GET /api/v1/tourism/contents/{contentId}` | `getMockTourismContentDetail` |
| `GET /api/v1/tourism/contents/sigungu`     | `getMockSigunguList`          |

분기는 [tourism-content-api.ts](../../src/entities/tourism-content/api/tourism-content-api.ts)의
`if (env.useMockTourismApi)` 세 줄뿐이라 화면·훅·컴포넌트 코드는 전혀 목을 모릅니다.

## 목 데이터가 흉내 낸 것

[tourism-content-mock.ts](../../src/entities/tourism-content/api/tourism-content-mock.ts)

**실제 TourAPI 응답의 지저분한 부분을 일부러 재현했습니다.** 목이 너무 깔끔하면
실 API가 돌아왔을 때 화면이 깨지는 걸 못 잡습니다.

- `<br>`로 이어진 여러 줄 (`useTime`, `parking`) → 접힘/펼침 확인용
- `/`로 나열된 요금 (`useFee`) → 1인당 요금 + 기타 요금 분리 확인용
- `가능(최초 60분 무료)`처럼 붙어 오는 주차 문자열
- `"0"`/`"1"` 여부 플래그 (`heritage*`, `barbecue`, `checkCooking` 등)
- `<a href="...">인스타그램</a>` 앵커가 여러 개 든 홈페이지 → URL 나열 확인용
- **`lDongSignguCd`가 항상 `null`** — 실 응답에서 관찰된 그대로(checklist A-7).
  화면은 `addr1`에서 시군구명을 찾아내야 합니다
- 시군구 17곳에 흩뿌린 좌표 → 지도 마커 확인용
- 사진 개수 1/2/3/4/5장 → 갤러리 분기 확인용, 일부는 `firstImage: null`로 폴백 확인
- 250ms 지연 → 스켈레톤·로딩 상태 확인용

### 실제와 다른 점 (알고 두는 것)

- **`satisfaction`을 대부분 채웁니다.** 실 API는 비로그인 회원에게 `null`을 주지만,
  적합도 UI를 볼 수 있어야 해서 넣었습니다. 4개 중 1개는 `null`로 두어 "만족도 없음"
  경로도 확인할 수 있습니다
- **이미지 URL은 관광공사 이미지 호스트를 그대로 씁니다.**
  아무 호스트나 쓸 수 없습니다 — `next/image`는 `next.config.ts`의 `remotePatterns`에
  없는 호스트를 만나면 **렌더 중 예외를 던져** `ImageWithFallback`의 `onError` 폴백까지
  가기 전에 페이지가 죽습니다 (`mock.invalid`로 시도했다가 실제로 당한 문제).
  이미지 서버도 같이 막혀 있으면 네트워크 오류로 떨어져 폴백이 나옵니다 — 정상 동작입니다
- 목록 `type`(POPULAR/SEASONAL)은 정렬 순서만 다르게 흉내 냅니다. 실제 추천 로직과 무관합니다
- 위시 토글은 목이 아니라 **실제 백엔드를 호출합니다.** 목 콘텐츠 ID(`mock-1` 등)는
  백엔드에 없으므로 하트를 누르면 실패할 수 있습니다 → 아래 "남은 것"

## 되돌리기 (API 복구 시)

1. `.env`에서 `NEXT_PUBLIC_USE_MOCK_TOURISM_API` 줄 삭제 → dev 서버 재시작 (**이걸로 끝**)
2. 코드에서 완전히 걷어내려면:
   - `src/entities/tourism-content/api/tourism-content-mock.ts` 삭제
   - `tourism-content-api.ts`의 목 import와 `if (env.useMockTourismApi)` 3줄 삭제
   - `src/shared/config/env.ts`의 `useMockTourismApi` 삭제
   - 이 문서 삭제
3. 복구 직후 **파싱 가정을 실데이터로 검증**하세요 — 목은 어디까지나 흉내입니다
   → [checklist/planning-design-pending.md](../checklist/planning-design-pending.md) B-14

## 남은 것

- **위시(하트)**: 목 콘텐츠 ID로 `POST /api/v1/wishes`를 부르면 백엔드가 모르는
  콘텐츠라 실패할 수 있습니다. 일정설계 화면에서 위시까지 눌러봐야 한다면
  `entities/wish` 쪽에도 같은 방식의 스위치를 넣으면 됩니다 (아직 안 했습니다)
- **AI 일정 생성**(`POST /api/v1/plans/generate`): 목 콘텐츠 ID를 보내면 `CONTENT_NOT_FOUND`가
  납니다. 장바구니·생성까지 목으로 확인해야 할 때 같이 논의가 필요합니다
