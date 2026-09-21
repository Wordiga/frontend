# 🔴 백엔드 전체 목 모드 — 공공데이터포털 API 장애 + QA 대응

- **발생**: 2026-09-06 · **최종 확인**: 2026-09-21
- **상태**: **현재 꺼져 있음** — `.env`가 `NEXT_PUBLIC_USE_MOCK_API=false`, 실 API는 개발 PC에서
  로컬로 띄운 백엔드를 Tailscale(`https://my-window-desktop.tail50957e.ts.net`)로 가리킵니다.
  목 모드 코드(`env.useMockApi` 분기, `shared/api/mock/*`)는 그대로 남겨 두고 필요할 때 한 줄로
  다시 켭니다(Figma 대조·QA 재현 시 계속 사용 중). 아래는 목 모드가 켜져 있던 시점의 기록
- 이 문서는 관광 콘텐츠만 목으로 처리하던 [tourism-api-down-mock-mode.md](./tourism-api-down-mock-mode.md)를
  대체합니다 (그 문서는 삭제했습니다).
- 요청별 응답 예시는 [mock-api-reference.md](../mock-api-reference.md) 참고.

---

## 무슨 일인가

공공데이터포털(한국관광공사 TourAPI)을 쓸 수 없어 관광 콘텐츠 조회가 전부 실패하고,
그 위에서 동작하는 AI 일정 생성·위시 등록도 같이 실패합니다. 그런데 QA가 예정돼 있어
**백엔드 상태와 무관하게 프론트가 자체적으로 응답할 수 있어야** 합니다.

그래서 관광 콘텐츠뿐 아니라 **로그인을 포함해 백엔드 응답이 필요한 모든 요청**을
목 데이터로 처리하는 스위치를 넣었습니다. 로그인까지 목으로 만든 이유: 로그인을
목으로 처리하면 발급되는 토큰도 가짜라, 그 토큰으로는 실제 백엔드의 인증 필요 API를
아무것도 호출할 수 없습니다 — 즉 로그인을 목으로 하는 순간 위시·일정·`/me`·회원탈퇴도
전부 같이 목으로 가야 앞뒤가 맞습니다.

## 켜고 끄는 법

`.env` 한 줄이 전부입니다. **`.env`는 gitignore라 각자 로컬에 직접 넣어야 합니다.**

```
NEXT_PUBLIC_USE_MOCK_API=true
```

- **끄기(= 실 API로 복귀)**: 이 줄을 지우고 dev 서버를 다시 띄우세요.
  `NEXT_PUBLIC_*`은 빌드 타임에 박혀서 **재시작해야 반영됩니다.**
- 값이 `true`가 아니면(줄이 없어도) 실 API를 씁니다 — 기본값이 실 API라 실수로
  목이 배포되는 일은 없습니다.
- 예전 `NEXT_PUBLIC_USE_MOCK_TOURISM_API`는 이 플래그 하나로 통합됐습니다.

## 무엇이 목으로 바뀌나

| 대상                                                        | 목 구현                                                                                        |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /api/v1/tourism/contents`                              | `entities/tourism-content/api/tourism-content-mock.ts`                                         |
| `GET /api/v1/tourism/contents/{contentId}`                  | 〃                                                                                             |
| `GET /api/v1/tourism/contents/sigungu`                      | 〃                                                                                             |
| 로그인(구글/카카오, `GET /oauth2/authorization/*`)          | `features/auth-login/model/use-oauth.ts` — 버튼 클릭 즉시 가짜 토큰으로 `/login/callback` 이동 |
| `GET /api/v1/me`                                            | `entities/auth/api/auth-mock.ts`                                                               |
| `POST /api/v1/wishes`, `DELETE`, `GET`, `GET /{folderName}` | `entities/wish/api/wish-mock.ts`                                                               |
| `POST /api/v1/plans/generate`                               | `features/generate-plan/api/generate-plan-mock.ts`                                             |
| `DELETE /api/v1/me`(회원탈퇴)                               | `features/delete-account/api/delete-account-mock.ts`                                           |

분기는 각 도메인 `*-api.ts`의 `if (env.useMockApi)` 한 줄씩이라 화면·훅·컴포넌트
코드는 전혀 목을 모릅니다 (기존 관광 콘텐츠 목과 같은 패턴).

## 공용 목 인프라 (`shared/api/mock/`)

여러 도메인이 같은 콘텐츠를 봐야 화면 간 데이터가 어긋나지 않으므로
(위시에 담긴 콘텐츠가 목록에서 본 것과 같은 제목·이미지여야 함), 공통 부분을
`shared/api/mock/`에 모았습니다. **entities는 서로 import할 수 없다는 FSD 규칙
때문에 shared에 둔 것**이지, 실제로 백엔드에 존재하는 계층이 아닙니다.

| 파일                   | 역할                                                                         |
| ---------------------- | ---------------------------------------------------------------------------- |
| `tourism-catalog.ts`   | 관광 콘텐츠 시드 데이터(54건) + 시군구 목록. 목록·상세·위시·일정생성이 공유  |
| `mock-delay.ts`        | 250ms 지연 — 스켈레톤·로딩 상태 확인용                                       |
| `mock-storage.ts`      | localStorage 읽기/쓰기/삭제 — 위시·일정처럼 등록/삭제가 있는 데이터용        |
| `mock-token.ts`        | 로그인 목 토큰 생성/파싱 (`mock-token.GOOGLE.<timestamp>` 형태)              |
| `plan-store.ts`        | AI로 생성한 일정을 localStorage에 저장 — "내 일정" 화면이 생기면 그대로 읽음 |
| `future-plans-mock.ts` | 아래 "아직 구현되지 않은 화면" 참고                                          |

## 로그인 목 처리

실제 OIDC 플로우는 브라우저를 백엔드로 리다이렉트하는데, 백엔드가 없으면 이동할
곳이 없습니다. 그래서 버튼 클릭 시 **provider 선택 화면 없이 즉시** 가짜 토큰을
만들어 실제 콜백과 같은 경로(`/login/callback?token=...`)로 이동시킵니다 — 콜백
페이지는 토큰이 진짜인지 몰라도 되므로 코드를 건드리지 않았습니다.

`GET /api/v1/me`는 저장된 토큰 문자열에서 provider(GOOGLE/KAKAO)를 읽어 그에 맞는
목 프로필을 돌려줍니다. 두 provider 버튼을 각각 눌러보면 다른 닉네임이 뜨는 걸로
확인할 수 있습니다.

## 위시 목 처리

새로고침해도 남아있어야 QA가 되므로 `localStorage`(`wordiga-mock-wishes`)에
저장합니다. 콘텐츠 스냅샷(제목·이미지·좌표)은 `tourism-catalog.ts`에서 가져옵니다
— 실 API처럼 위시 등록 시 서버가 콘텐츠를 조회해 스냅샷을 만드는 것과 같은 모양입니다.
폴더명은 `addr1`에서 찾은 시군구명입니다(`entities/tourism-content/lib/region-name.ts`와
같은 규칙을 목 전용으로 복제 — shared가 entities를 import할 수 없어서입니다).

## AI 일정 생성 목 처리

`features/generate-plan/api/generate-plan-mock.ts`가 선택한 콘텐츠를 일수만큼
균등하게 나눠 09:00부터 순서대로 배치합니다. **실제 AI처럼 동선을 최적화하지
않습니다** — 화면(일자별 카드·이동시간 표시)을 확인하기 위한 용도입니다.
생성된 일정은 `plan-store.ts`에 저장됩니다.

## 아직 구현되지 않은 화면 (Figma 목업 없음)

"내 일정"(목록·상세·수정·삭제)과 "AI 제안서"(생성·조회·삭제) 화면은 아직 프론트
코드(엔티티·타입·페이지) 자체가 없습니다(`docs/todo/ai-plan-proposal-frontend.md`).
그 화면을 새로 만들 때 쓸 수 있도록 **api-spec.md 8~15번 API의 목 데이터 생성
함수만 미리 만들어뒀습니다** — 아무 화면에서도 import하지 않는 대기 상태입니다.

→ [shared/api/mock/future-plans-mock.ts](../../src/shared/api/mock/future-plans-mock.ts)

화면을 만들 때 이 파일의 함수들을 알맞은 위치(`entities/plan`, `features/plan-*` 등
— FSD 배치가 애매하면 CLAUDE.md 지침대로 먼저 확인)로 옮기고, `env.useMockApi` 분기를
새 `*-api.ts` 파일에 연결하세요. `POST /api/v1/plans/generate`(이미 연결됨)가 만든
일정이 `plan-store.ts`에 저장돼 있어서, 목록·상세 함수를 연결하면 장바구니로 생성한
일정이 바로 보입니다.

같은 이유로 `GET /api/v1/tourism/categories`(테마·카테고리 목록, 좌측 탭 작업이
보류 중인 그 API)의 목 데이터도 이 파일에 준비해뒀습니다.

## 목 데이터가 흉내 낸 것 (관광 콘텐츠)

**실제 TourAPI 응답의 지저분한 부분을 일부러 재현했습니다.** 목이 너무 깔끔하면
실 API가 돌아왔을 때 화면이 깨지는 걸 못 잡습니다.

- `<br>`로 이어진 여러 줄 (`useTime`, `parking`) → 접힘/펼침 확인용
- `/`로 나열된 요금 (`useFee`) → 1인당 요금 + 기타 요금 분리 확인용
- `가능(최초 60분 무료)`처럼 붙어 오는 주차 문자열
- `"0"`/`"1"` 여부 플래그 (`heritage*`, `barbecue`, `checkCooking` 등)
- `<a href="...">인스타그램</a>` 앵커가 여러 개 든 홈페이지 → URL 나열 확인용
- **`lDongSignguCd`가 항상 `null`** — 실 응답에서 관찰된 그대로. 화면은 `addr1`에서
  시군구명을 찾아내야 합니다
- 시군구 17곳에 흩뿌린 좌표 → 지도 마커 확인용
- 사진 개수 1/2/3/4/5장 → 갤러리 분기 확인용, 일부는 `firstImage: null`로 폴백 확인
- 250ms 지연 → 스켈레톤·로딩 상태 확인용
- **시군구 17 × 관광타입 8 × 6건 = 816건** — 일정설계 화면에서 지역 + 테마(탭)를 같이
  걸러도(탭 하나당 대표 관광타입 1개만 조회) 결과가 비어 보이지 않도록 모든 조합에 최소
  6건씩 채웠습니다 (2026-09-07 확장, 이전엔 54건 고정 시드라 조합에 따라 비어 보였습니다)
- **사진은 `picsum.photos` 시드 이미지**(`mockImageUrl()`)를 씁니다 — 콘텐츠마다, 같은
  콘텐츠 안의 사진마다도 전부 다른 사진이 나옵니다. 실 콘텐츠 ID 없이는 진짜 TourAPI
  이미지 URL을 알 수 없어 대신 씁니다(`next.config.ts`에 `picsum.photos` 허용 추가)

### 실제와 다른 점 (알고 두는 것)

- **`satisfaction`을 대부분 채웁니다.** 실 API는 비로그인 회원에게 `null`을 주지만,
  적합도 UI를 볼 수 있어야 해서 넣었습니다. 4개 중 1개는 `null`로 두어 "만족도 없음"
  경로도 확인할 수 있습니다
- 목록 `type`(POPULAR/SEASONAL)은 정렬 순서만 다르게 흉내 냅니다. 실제 추천 로직과 무관합니다
- AI 제안서(DOCX) 목은 실제 파일을 만들지 않습니다 — `previewUrl`/`downloadUrl`이
  `about:blank`입니다. 그 화면을 만들 때 "목 모드에서는 미리보기·다운로드를
  지원하지 않습니다" 같은 안내로 대체하세요

## 되돌리기 (API 복구 시)

1. `.env`에서 `NEXT_PUBLIC_USE_MOCK_API` 줄 삭제 → dev 서버 재시작 (**이걸로 끝**)
2. 코드에서 완전히 걷어내려면:
   - `src/shared/api/mock/` 폴더 전체 삭제
   - `src/entities/tourism-content/api/tourism-content-mock.ts`,
     `src/entities/auth/api/auth-mock.ts`, `src/entities/wish/api/wish-mock.ts`,
     `src/features/generate-plan/api/generate-plan-mock.ts`,
     `src/features/delete-account/api/delete-account-mock.ts` 삭제
   - 각 `*-api.ts`의 목 import·`if (env.useMockApi)` 분기 제거 (5개 파일)
   - `src/features/auth-login/model/use-oauth.ts`의 목 분기 제거
   - `src/shared/config/env.ts`의 `useMockApi` 제거
   - `next.config.ts`의 `picsum.photos` remotePattern 제거
   - 이 문서 삭제
3. 복구 직후 **파싱 가정을 실데이터로 검증**하세요 — 목은 어디까지나 흉내입니다
   → [checklist/planning-design-pending.md](../checklist/planning-design-pending.md) B-14

## 남은 것

- 회원탈퇴(`DELETE /api/v1/me`) 목은 위시·일정 목 데이터를 지우지만, 로그인 토큰
  자체는 지우지 않습니다 — 실 API와 동일하게 `features/auth-logout` 조합이 담당합니다
- 목 모드에서 두 로그인 버튼(구글/카카오)이 서로 다른 가짜 계정으로 로그인되므로,
  "다른 계정으로 다시 로그인" 같은 시나리오도 확인할 수 있습니다
