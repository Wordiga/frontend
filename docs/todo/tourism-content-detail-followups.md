# 콘텐츠 상세 화면 — 구현하지 않은 나머지

- **확인**: 2026-08-05 · **최종 확인**: 2026-09-29 (코드 대조 — 아래 ☐ 4건 모두 그대로 미구현, 전부 기획·디자인 지시 대기)
- 콘텐츠 상세 화면 1차 구현(`widgets/tourism-content-detail`, `/contents/[contentId]`)에서 의도적으로 제외한 항목들입니다.
- 갤러리 라이트박스(2026-08-24)와 만족도 표시(2026-08-24)는 이후 추가 구현되어 아래 목록에서 뺐습니다.
- 2026-09-07: 세부정보 영역을 `/plan` 모달과 같은 관광타입별 분기(`buildDetailRows` + `entities/tourism-content/ui/tourism-content-detail-info.tsx`)로 교체, "이 장소로 일정 설계하기" CTA를 장바구니에 연결 — 이 화면의 세부정보 렌더링 기준은 [tourism-content-display-fields.md](../tourism-content-display-fields.md).

---

## ☐ ~~숙박(32)~~·여행코스(25) 전용 레이아웃 — 숙박은 완료(2026-09-18), 여행코스만 남음

- **숙박 객실 정보 — 구현 완료(2026-09-18)**: Figma(모달 node-id=2509-18593, 상세페이지 2545-9622)대로
  `entities/tourism-content/lib/room-display.ts` + `ui/tourism-content-room-list.tsx` +
  `ui/tourism-content-room-thumbnail.tsx`를 모달·상세페이지가 공유. 노출 정책(대표 썸네일 1장 +
  2장 이상이면 라이트박스, 이미지 없으면 영역 비움, 최대인원→면적 내림차순, 요금 없는 객실 제외)은
  기획 문서 기준. 면적 아이콘은 2026-09-20 `size_room.svg`로 교체됨
- **여행코스(25) 하위 코스 목록**(`subContentId`/`subName`/`subDetailImage` 등)은 `details[]` 모양이
  달라 아직 표현하지 않습니다 — **필요**: 전용 레이아웃 기획·디자인
- **관련 코드**: [tourism-content-detail-section.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-section.tsx)

## ☐ "보령시 · 힐링" 서브타이틀의 "힐링" 태그

Figma 목업에는 지역명 뒤에 "힐링" 같은 태그가 붙어 있는데, 대응하는 API 필드가 없습니다(`lclsSystm1/2/3`은 분류 코드일 뿐 이런 라벨이 아님). 지금은 목록 카드와 같은 방식(`addr1` 전체 + 관광타입 라벨)으로 대체하고 태그는 생략했습니다.

- **정해야 할 것**: "힐링" 태그가 어느 필드에서 오는지 (백엔드에 없다면 새 필드가 필요할 수도 있음) → 디자이너·백엔드 확인 필요

## ☐ 월별 기후(`monthlyWeather`)·계절 사진(`seasonalImages`)

API 응답에는 있지만 아직 이 필드들을 쓰는 디자인이 없어 렌더링하지 않습니다(타입에는 선언돼 있음).
날씨는 이 필드가 아니라 별도 `GET /api/v1/weather`를 `/plans/[planId]` 지도 배지가 씁니다(2026-09-18)
— 콘텐츠 상세 화면에서는 여전히 미사용.

- **필요**: 노출 여부·UI 기획

## ☐ 지도(`mapx`/`mapy`) 표시

→ [map-library.md](map-library.md). 카카오맵은 위시 폴더 상세·`/plan`·`/plans/[planId]`에 이미 도입됐고(`shared/lib/kakao-map-sdk.ts`, `use-kakao-map-markers.tsx`), **콘텐츠 상세 화면(`/contents/[contentId]`)에만 아직 없습니다** — 디자인 지시가 오면 기존 훅을 재사용해 단일 마커로 붙이면 됩니다
