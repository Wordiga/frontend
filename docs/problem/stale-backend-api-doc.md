# 🟡 `backend/docs/tourism-content-api.md`가 낡아 실제와 다름

- **발견**: 2026-08-19 · **최종 확인**: 2026-08-20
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

## 할 일

- 낡은 문서 **폐기**(권장) 또는 갱신 — 백엔드 담당자 확인 필요 → [checklist/backend-pending.md](../checklist/backend-pending.md)
- 단, `contentTypeId` → 한글 라벨 표는 프론트 `CONTENT_TYPE_LABEL`의 출처이므로 폐기 전에 옮길 곳을 정하세요
