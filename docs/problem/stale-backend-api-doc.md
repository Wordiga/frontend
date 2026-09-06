# 🟡 `backend/docs`가 실제와 다름 — 명세를 그대로 믿지 말 것

- **발견**: 2026-08-19 · **범위 확장**: 2026-09-06
- **2026-09-06 확인**: `tourism-content-api.md`뿐 아니라 **`backend/docs` 전반과
  일부 코드에 outdated한 항목이 있습니다.** `api-spec.md`도 예외가 아닙니다
- **영향**: 이 문서를 보고 구현하면 **응답 파싱부터 틀립니다**

---

## 같은 엔드포인트를 두 문서가 다르게 기술합니다

실제 코드는 `api-spec.md` 기준입니다.

| 항목      | `api-spec.md` (= 실제)           | `tourism-content-api.md` (낡음) |
| --------- | -------------------------------- | ------------------------------- |
| 응답      | `{ items, page, size, hasNext }` | 최상위 배열                     |
| 페이징    | `page` / `size`                  | `numOfRows`                     |
| 계절 기준 | `visitDate`                      | `baseYm`                        |
| 주소      | `addr1`                          | `location`                      |
| 이미지    | `firstImage`                     | `firstimage`                    |

## 왜 위험한가

프론트 타입이 백엔드와 **전 필드 불일치**였던 사고가 이미 한 번 있었습니다
→ [issue/2026-08-05-tourism-content-type-realignment.md](../issue/2026-08-05-tourism-content-type-realignment.md)

같은 저장소에 서로 모순되는 두 문서가 있으면 그 사고가 반복됩니다.

## `api-spec.md`와 실응답이 달랐던 것 (직접 확인된 것만)

새로 발견하면 여기 추가하세요.

| 항목                                  | 명세                    | 실응답              | 프론트 대응                                                                                                  |
| ------------------------------------- | ----------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------ |
| `items[].lDongSignguCd`               | 시군구 코드 제공        | **항상 `null`**     | `addr1`에서 시군구명을 찾아 씁니다 → [region-name.ts](../../src/entities/tourism-content/lib/region-name.ts) |
| `images[].alt`                        | 이전 프론트 타입이 기대 | **없는 필드**       | `imageName`으로 교체                                                                                         |
| 행사 `eventStartDate`·`eventEndDate`  | `LocalDate`             | `"20261001"` 문자열 | `2026.10.01`로 변환                                                                                          |
| 여부 필드(`heritage*`, `barbecue` 등) | String                  | `"0"`/`"1"` 플래그  | 말로 바꾸고 `"0"`은 숨김                                                                                     |

### 지금 검증이 멈춰 있는 부분

장소 상세 모달의 **관광타입별 `intro` 필드 목록**은 `api-spec.md`와
[tourism-content-display-fields.md](../tourism-content-display-fields.md)를 근거로 짜였는데,
**관광공사 API 장애로 실응답과 대조하지 못했습니다**
(→ [backend-full-mock-mode.md](backend-full-mock-mode.md)).

명세가 낛을 수 있다는 게 확인된 이상, **API 복구 직후 타입별로 응답을 한 번씩
직접 뽑아 대조하세요.** 문자열 파싱 가정도 같이 확인해야 합니다
→ [checklist/planning-design-pending.md](../checklist/planning-design-pending.md) B-14

## 개발 환경 전제 (2026-09-06)

- 백엔드는 **AWS에 배포된 것을 씁니다.** 로컬 Docker로 띄우지 않습니다 —
  `HANDOFF.md`나 옵셔 브랜치 README의 `docker compose ...` 안내는 과거 기록입니다
- 로컬에서 배포 API를 부를 때는 CORS 프록시를 거칩니다
  → [cors-dev-proxy-workaround.md](cors-dev-proxy-workaround.md)
- **목 모드가 꺼져 있을 때는** 로그인을 배포 웹사이트에서 받은 토큰을 로컬 브라우저에
  직접 넣어 씁니다. OAuth 리다이렉트가 로컬로 돌아오지 않아서 생긴 우회법입니다
  (토큰 키는 [token-storage.ts](../../src/shared/lib/token-storage.ts) 참고).
  따라서 **로그인이 필요한 화면도 로컬에서 테스트할 수 있습니다** —
  CORS 문서의 "로그인 없이 되는 화면만 테스트할 수 있다"는 이젠 맞지 않습니다
- 2026-09-06부터는 관광 콘텐츠뿐 아니라 **로그인·위시·일정 생성·`/me`·회원탈퇴까지
  전부 목 데이터로 처리할 수 있습니다** → [backend-full-mock-mode.md](backend-full-mock-mode.md).
  카카오지도만 목 모드와 무관하게 항상 정상입니다

## 할 일

- 낡은 문서 **폐기**(권장) 또는 갱신 — 백엔드 담당자 확인 필요 → [checklist/backend-pending.md](../checklist/backend-pending.md)
- 단, `contentTypeId` → 한글 라벨 표는 프론트 `CONTENT_TYPE_LABEL`의 출처이므로 폐기 전에 옮길 곳을 정하세요
