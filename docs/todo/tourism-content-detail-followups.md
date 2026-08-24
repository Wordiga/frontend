# 콘텐츠 상세 화면 — 구현하지 않은 나머지

- **확인**: 2026-08-05 · **최종 확인**: 2026-08-24
- 콘텐츠 상세 화면 1차 구현(`widgets/tourism-content-detail`, `/contents/[contentId]`)에서 의도적으로 제외한 항목들입니다.
- 갤러리 라이트박스(2026-08-24)와 만족도 표시(2026-08-24)는 이후 추가 구현되어 아래 목록에서 뺐습니다.

---

## ☐ 숙박(32)·여행코스(25) 전용 레이아웃

지금 화면은 `common` + `details[]`(범용 반복정보 `infoName`/`infoText`) 조합만 렌더링합니다. 숙박의 객실 목록(`DetailInfo`의 객실 변형, `roomImages` 포함)과 여행코스의 하위 코스 목록(`subContentId`/`subName`/`subDetailImage` 등)은 `details[]` 모양 자체가 달라 지금 컴포넌트로 표현할 수 없습니다.

- **필요**: 두 관광타입 전용 상세 화면 기획·디자인
- **관련 코드**: [tourism-content-detail-info.tsx](../../src/widgets/tourism-content-detail/ui/tourism-content-detail-info.tsx)

## ☐ "보령시 · 힐링" 서브타이틀의 "힐링" 태그

Figma 목업에는 지역명 뒤에 "힐링" 같은 태그가 붙어 있는데, 대응하는 API 필드가 없습니다(`lclsSystm1/2/3`은 분류 코드일 뿐 이런 라벨이 아님). 지금은 목록 카드와 같은 방식(`addr1` 전체 + 관광타입 라벨)으로 대체하고 태그는 생략했습니다.

- **정해야 할 것**: "힐링" 태그가 어느 필드에서 오는지 (백엔드에 없다면 새 필드가 필요할 수도 있음) → 디자이너·백엔드 확인 필요

## ☐ 월별 기후(`monthlyWeather`)·계절 사진(`seasonalImages`)

API 응답에는 있지만 아직 이 필드들을 쓰는 디자인이 없어 타입에도 선언하지 않았고 렌더링하지 않습니다.

- **필요**: 노출 여부·UI 기획

## ☐ 지도(`mapx`/`mapy`) 표시

→ [map-library.md](map-library.md) (카카오맵 사용 결정됨, 아직 미도입)
