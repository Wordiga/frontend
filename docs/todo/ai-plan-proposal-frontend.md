# AI 일정·제안서 화면 — 프론트 전체 미구현 (가장 큰 남은 작업)

- **확인**: 2026-08-19 (백엔드 코드 직접 확인) · **최종 확인**: 2026-08-20
- **막고 있는 것**: 백엔드가 아니라 **프론트**입니다. `entities/plan` 슬라이스 자체가 없습니다

---

## 백엔드는 이미 전부 구현돼 있습니다

> 2026-08-19 이전 문서에는 "백엔드 Todo"라고 적혀 있었지만 **틀린 정보였습니다.**
> `PlanController`/`ProposalService`를 직접 확인한 결과입니다.

| 기능                              | 엔드포인트                                             |
| --------------------------------- | ------------------------------------------------------ |
| 일정 생성                         | `POST /api/v1/plans/generate`                          |
| 일정 목록·상세                    | `GET /api/v1/plans`, `GET /api/v1/plans/{planId}`      |
| 일정 수정                         | `PATCH /api/v1/plans/{planId}`                         |
| 일정 콘텐츠 수정                  | `PUT /api/v1/plans/{planId}/contents`                  |
| 일정 삭제                         | `DELETE /api/v1/plans/{planId}`                        |
| 제안서 생성·조회·삭제 (DOCX 포함) | `POST`/`GET`/`DELETE /api/v1/plans/{planId}/proposals` |

- 명세: `backend/docs/api-spec.md` API 7~13
- 코드: `backend/src/main/java/com/wordiga/plan/`, `.../proposal/`

## 프론트에서 해야 할 것

1. **`entities/plan` 슬라이스 신설** — `model/types.ts` → `api/plan-api.ts` → `api/plan-queries.ts` (CLAUDE.md의 entities 구조)
2. **헤더 "내 일정" 버튼 활성화** — 현재 [main-header.tsx](../../src/widgets/main-header/ui/main-header.tsx)에서 `disabled` 상태
3. **DOCX 다운로드를 위한 바이너리 응답 지원** — 아래 참고
4. 일정 목록/상세/편집 화면 (기획 필요)

## 선행 작업: `shared/api/instance.ts`의 바이너리 응답 지원

[instance.ts](../../src/shared/api/instance.ts)는 응답을 **항상 JSON으로 파싱**합니다.
제안서 DOCX 다운로드에는 `blob` 응답 옵션이 필요합니다.

- `RequestOptions`에 `responseType?: "json" | "blob"` 추가하고 파싱 분기
- 백엔드 제안서 API가 이미 있으므로, 가상의 미래 요구가 아니라 이 화면을 만들 때 **바로** 필요합니다
