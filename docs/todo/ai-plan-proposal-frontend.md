# AI 일정·제안서 화면 — 완료 (2026-09-07)

- **확인**: 2026-08-19 (백엔드 코드 직접 확인) · **최종 확인**: 2026-09-07
- **진행 상태**: 전부 완료. 결과 화면(`/plans/[planId]`, AI 제안서 생성·뷰어·다운로드
  포함)은 [plan-detail-handoff.md](../plan-detail-handoff.md) 참고. "내 일정 목록"
  화면(`/plans`)과 헤더 "내 일정"·"위시리스트" 버튼 활성화까지 2026-09-07에 마무리
  — Figma 목업(node-id=550-718 "Empty State", 1587-9863 "일정이 존재할 경우",
  "위시리스트와 동일한 구조") 기준. `widgets/plan-list`(`entities/wish`의
  `wish-folder-list` 구조를 그대로 따름) 신설, `entities/plan/lib/format-period-label.ts`로
  기간 포맷터를 `widgets/plan-detail`과 공유하도록 분리함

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

1. ~~`entities/plan` 슬라이스 신설~~ — 완료 (2026-09-07). `model/types.ts` → `api/plan-api.ts`
   → `api/plan-queries.ts` (CLAUDE.md의 entities 구조). 제안서 API(`api-spec.md` 13~15)도 함께 추가함
2. ~~헤더 "내 일정" 버튼 활성화~~ — 완료 (2026-09-07). "내 일정 목록" 화면(`/plans`,
   `GET /api/v1/plans`)을 만들고 [main-header.tsx](../../src/widgets/main-header/ui/main-header.tsx)의
   `disabled`를 풀어 `/plans`로 연결함. 겸사겸사 "위시리스트" 버튼도 헤더에 추가함
   (기존엔 URL 직접 입력으로만 접근 가능했음)
3. ~~DOCX 다운로드를 위한 바이너리 응답 지원~~ — **불필요로 정정 (2026-09-07)**. 아래 참고
4. ~~일정 목록/편집 화면, AI 제안서 생성·뷰어 화면~~ — 완료 (2026-09-07). `docx-preview`
   패키지로 브라우저에서 직접 렌더링 — 상세는
   [plan-detail-handoff.md](../plan-detail-handoff.md) 참고

## 정정: `shared/api/instance.ts`의 바이너리 응답 지원은 필요 없습니다

이전 버전은 "DOCX 다운로드에 blob 응답 옵션이 필요하다"고 적었지만, api-spec.md 13·14를
다시 보면 `POST`/`GET /plans/{planId}/proposals`는 **JSON**을 반환하고(`previewUrl`·
`downloadUrl`이 이미 presigned S3 URL) DOCX 바이트 자체는 그 URL로 **직접**(우리 백엔드가
아니라 S3로) 요청해서 받습니다. S3 요청은 `Authorization: Bearer` 헤더도, `apiBaseUrl`
접두사도 필요 없어(오히려 있으면 안 됨) `shared/api/instance.ts`를 거치지 않고 평범한
`fetch(previewUrl)`로 받으면 됩니다 — instance.ts 자체는 손댈 필요가 없습니다.
