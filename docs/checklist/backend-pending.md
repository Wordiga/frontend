# 백엔드 확인·대기 항목

- **최종 확인**: 2026-08-24
- 각 항목은 **백엔드 담당자에게 물어보거나, 배포를 기다려야** 진행됩니다

---

## A. 물어봐야 할 것

### ☐ A-1. `categoryName`은 정식 응답 필드인가?

실제 `TourismContentDto`에는 `categoryName`이 있는데 `api-spec.md` 응답 표에는 빠져 있습니다.

- **현재 프론트 동작**: optional로 선언하고, 없으면 `contentTypeId` → 한글 라벨 매핑으로 대체
- **정식이면**: `api-spec.md`에 반영하고, `TourismContentSummary.categoryName`의 `?`를 걷어냅니다
- **관련 코드**: [types.ts](../../src/entities/tourism-content/model/types.ts)

### ☐ A-2. 관람 소요시간(`estimatedDurationMin`)을 줄 계획이 있는가?

`tourism-content-api.md`에 "현재 미제공"으로 적혀 있고 DTO에도 없습니다(2026-08-19 재확인).
그런데 **Figma 카드 디자인에는 "관람 N분 소요" 줄이 있습니다.**

- **현재 프론트 동작**: 값이 없으면 그 줄을 렌더링하지 않음 (카드 높이가 한 줄 줄어듦)
- **주지 않기로 하면**: 디자이너와 카드 레이아웃을 확정해야 합니다
- 프론트 카드 컴포넌트는 이미 준비돼 있어, 배포되면 **호출부 2줄**이면 켜집니다

### ☐ A-3. `tourism-content-api.md`를 폐기해도 되는가?

`api-spec.md`와 내용이 어긋나 있습니다 → [problem/stale-backend-api-doc.md](../problem/stale-backend-api-doc.md)

### ☐ A-4. `type=PERSONALIZED`에서 `isWished`가 항상 `false`인 버그 — 수정 일정

GitHub 이슈로 기록돼 있습니다 → [problem/personalized-iswished-backend-bug.md](../problem/personalized-iswished-backend-bug.md)
개인화 추천 화면 착수 **전에** 처리돼야 합니다.

### ☐ A-5. 콘텐츠 상세 조회(`GET /api/v1/tourism/contents/{contentId}`) 응답에 `isWished`를 줄 계획이 있는가?

목록 API(API 1)에는 `isWished`가 있는데 상세 API(API 2)에는 없습니다 (`api-spec.md` 응답 표 전체 확인, 실 서버 응답도 동일).

- **현재 프론트 동작**: 콘텐츠 상세 화면의 하트는 항상 빈 상태로 시작합니다. 로그인 후 실제로는 위시에 담아둔 콘텐츠여도 최초 진입 시 빈 하트로 보이고, 눌러야 다시 반영됩니다
- **관련 코드**: [tourism-content-detail-header.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-header.tsx)

---

## B. 배포를 기다리는 것 — 배포되면 아래 "할 일"만 하면 됩니다

### ~~B-1. `GET /api/v1/wishes` 신설 (전체 위시 반환)~~ — 불필요해짐 (2026-08-24)

마이페이지 위시리스트가 **시 폴더 → 폴더 내부 콘텐츠** 구조로 확정돼, 기존 `GET /api/v1/wishes` + `GET /api/v1/wishes/{folderName}`만으로 구현 가능합니다. 신규 엔드포인트 요청 철회 → [todo/mypage-wishlist.md](../todo/mypage-wishlist.md)

(경로 정정 2026-08-24: `WishController` 실제 매핑은 `/api/v1/wishes`·`/api/v1/wishes/{folderName}`이지 `/folders` 세그먼트가 없습니다 → [problem/wish-folder-api-path-mismatch.md](../problem/wish-folder-api-path-mismatch.md))

### ☐ B-2. `TourismContentDto.estimatedDurationMin` 배포 (위 A-2)

**배포되면:**

- `entities/tourism-content/model/types.ts`의 `TourismContentSummary`에 `estimatedDurationMin: number | null` 추가
- `widgets/tourism-content-carousel/ui/tourism-content-carousel-section.tsx`에서 `durationMinutes={content.estimatedDurationMin}` 연결

### ☐ B-3. `categoryName` 공식화 (위 A-1)

**확정되면:** `TourismContentSummary.categoryName`의 `?` 제거
