# 백엔드 확인·대기 항목

- **최종 확인**: 2026-09-05
- 각 항목은 **백엔드 담당자에게 물어보거나, 배포를 기다려야** 진행됩니다

---

## A. 물어봐야 할 것

### ~~A-1. `categoryName`은 정식 응답 필드인가?~~ — 해결됨 (2026-09-05)

`api-spec.md` a71e639(2026-09-02) 갱신으로 `items[].categoryName`이 정식 응답 필드로 등재됐습니다.
`TourismContentSummary.categoryName`의 `?`를 제거했습니다 (여전히 nullable이라 `??` 라벨 대체 로직은 유지).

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

### ☐ A-6. 관광 콘텐츠 목록 응답에 총 개수를 추가해 줄 수 있는가?

`GET /api/v1/tourism/contents` 응답은 `page`·`size`·`hasNext`만 주고
총 개수(`totalElements`) 또는 총 페이지 수(`totalPages`)를 주지 않습니다.

- **막히는 것**: 일정설계 화면이 페이지네이션 방식으로 정해졌는데, 총 개수가 없으면
  `1 2 3 … 12` 같은 **번호 목록을 그릴 수 없고** 이전/다음 버튼만 가능합니다
- **물어볼 것**: Spring `Page`를 쓰고 있다면 `totalElements`는 이미 계산되고 있을 텐데
  응답 DTO에서 빠놓은 것인지, 아니면 TourAPI 특성상 총 개수를 알 수 없어 의도적으로 버린 것인지
- **관련**: [team-review-pending.md](team-review-pending.md) T-5

### ☐ A-7. 목록 응답의 `lDongSignguCd`가 실서버에서 항상 `null`입니다

명세에는 `items[].lDongSignguCd`(법정동 시군구 코드)가 있지만, 로컬 백엔드 응답을
직접 확인한 결과 **모두 `null`** 이었습니다 (2026-09-05, `type=SEASONAL` 응답 샘플).

- **막힌 것**: 일정설계 카드의 부제목이 목업상 "보령시 · 관광지"인데, 코드가 없으면
  시군구명을 붙일 수 없습니다
- **현재 프론트 동작**: 코드가 없으면 `addr1`에 들어 있는 시군구명을 찾아 대신 씁니다
  (가장 긴 이름 우선 — "천안시"보다 "천안시 서북구") →
  [region-name.ts](../../src/entities/tourism-content/lib/region-name.ts)
- **물어볼 것**: 채울 계획이 있는지. 안 준다면 지역 필터(`lDongSignguCd` 쿼리)는
  정상 동작하는데 응답에만 없는 것이라 불일치가 이상합니다

### ☐ A-8. 일정 콘텐츠(`PlanContent`) 응답에 썸네일 이미지를 줄 계획이 있는가?

`api-spec.md` 7·9·11(`PlanContent`)에는 이미지 필드가 전혀 없습니다. 그런데 일정생성 결과
화면 Figma 카드에는 콘텐츠마다 썸네일이 있습니다.

- **막힌 것**: 카드에 이미지를 그리려면 `contentId`마다 `GET /api/v1/tourism/contents/{contentId}`를
  추가로 호출해야 하는데(일정 하나에 최대 10개), N+1 호출이라 부담이 큽니다
- **현재 프론트 동작**: 썸네일 자리에 타입 아이콘 placeholder만 표시합니다
  (`widgets/plan-detail/ui/plan-detail-card.tsx`)
- **물어볼 것**: `PlanContent`에 `firstImage`를 추가해 줄 수 있는지(생성 시점에 콘텐츠
  스냅샷을 이미 참조하므로 위시 목록처럼 스냅샷 저장이 가능할 것으로 보임)

### ☐ A-9. 일정 카드의 실내 여부·우천시 추천 — 백엔드 미제공 (지시서에 이미 명시됨)

일정생성 결과 화면 Figma 카드(node-id=1649-15711 등)에는 "우천시 추천 ⓘ {대체 콘텐츠명}"
서브 콘텐츠 줄이 있지만, `PlanContent`(api-spec.md 7·9·11)에 실내 여부·대체 추천 콘텐츠
필드가 없습니다. **작업 지시서(`일정생성 페이지 작업.txt` 22행)에 "구현 시 무시하고 docs에는
기록"이라고 이미 명시돼 있어 팀 확인 대기 항목이 아니라 알려진 제외 범위입니다** — 나중에
백엔드가 필드를 추가하면 카드에 서브 콘텐츠 줄을 붙이면 됩니다.

---

## B. 배포를 기다리는 것 — 배포되면 아래 "할 일"만 하면 됩니다

### ~~B-1. `GET /api/v1/wishes` 신설 (전체 위시 반환)~~ — 불필요해짐 (2026-08-24)

마이페이지 위시리스트가 **시 폴더 → 폴더 내부 콘텐츠** 구조로 확정돼, 기존 `GET /api/v1/wishes` + `GET /api/v1/wishes/{folderName}`만으로 구현 가능합니다. 신규 엔드포인트 요청 철회. 화면 구현 완료(2026-08-25) → `/wishlist`, `/wishlist/[folderName]`

(경로 정정 2026-08-24, 수정 완료 2026-08-25 → [done/2026-08-25-wish-folder-api-path-mismatch.md](../done/2026-08-25-wish-folder-api-path-mismatch.md))

### ☐ B-2. `TourismContentDto.estimatedDurationMin` 배포 (위 A-2)

**배포되면:**

- `entities/tourism-content/model/types.ts`의 `TourismContentSummary`에 `estimatedDurationMin: number | null` 추가
- `widgets/tourism-content-carousel/ui/tourism-content-carousel-section.tsx`에서 `durationMinutes={content.estimatedDurationMin}` 연결

### ~~B-3. `categoryName` 공식화 (위 A-1)~~ — 해결됨 (2026-09-05)
