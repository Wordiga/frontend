# 관광 콘텐츠 도메인 타입이 백엔드 응답과 전부 불일치

- **해결**: 2026-08-05 (`183db8b` 타입 재정의)
- **관련 코드**: [types.ts](../../src/entities/tourism-content/model/types.ts), [tourism-content-card.tsx](../../src/entities/tourism-content/ui/tourism-content-card.tsx)

---

## 문제점

7개 필드 중 **백엔드 응답과 이름이 일치하는 것이 하나도 없었습니다.**

| 프론트 기존       | 실제 백엔드 `TourismContentDto` |
| ----------------- | ------------------------------- |
| `id`              | `contentId`                     |
| `name`            | `title`                         |
| `location`        | `addr1`                         |
| `category`        | `categoryName`                  |
| `imageUrl`        | `firstImage`                    |
| `durationMinutes` | 없음                            |
| `isWishlisted`    | 없음                            |

응답에 있는데 타입에 없던 필드도 6개였습니다(`contentTypeId`, `mapx`, `mapy`, `lDongSignguCd`, `recommendationScore`, `recommendationReasons`).
게다가 응답은 배열이 아니라 `{ items, page, size, hasNext }` 객체입니다.

그 결과 카드가 존재하지 않는 필드를 렌더링하고 있었습니다 — 특히 `durationMinutes`는 백엔드가 아예 주지 않아 화면에 `관람 undefined분 소요`가 찍혔습니다.

CLAUDE.md 규칙("API 응답 필드명은 백엔드 스펙을 그대로 따른다")에도 어긋났습니다.

## 개선방안

백엔드 DTO 필드명을 그대로 쓰는 타입으로 전면 교체하고, **백엔드가 주지 않는 값은 도메인 타입에 넣지 않습니다.**

## 수정내용

- `TourismContentSummary` — 백엔드 필드명 그대로
- `TourismContentListResponse` — `{ items, page, size, hasNext }`
- `TourismContentListParams` / `TourismListType` — 요청 파라미터·목록 구분
- `CONTENT_TYPE_LABEL` — `contentTypeId` → 한글 라벨 매핑(12:관광지 … 39:음식점). `categoryName`이 비었을 때의 대체값

카드 렌더링:

```tsx
const category =
  content.categoryName ?? CONTENT_TYPE_LABEL[content.contentTypeId];
const subtitle = [content.addr1, category].filter(Boolean).join(" · "); // 있는 것만 · 로 연결
```

## 남긴 판단 두 가지

### 1. 소요시간은 도메인 타입이 아니라 **컴포넌트 prop**으로

백엔드가 안 주는 값을 도메인 타입에 넣으면 "언젠가 오겠지" 하는 유령 필드가 됩니다.
대신 `tourism-content-card.tsx`가 `durationMinutes?: number | null`을 prop으로 받아 값이 있을 때만 그 줄을 렌더링합니다.
백엔드가 `estimatedDurationMin`을 배포하면 호출부에서 연결하는 2줄이면 켜집니다 → [checklist/backend-pending.md](../checklist/backend-pending.md)

### 2. 하트 위치 지정은 카드가 책임진다

이전에는 하트 버튼의 위치 클래스(`absolute top-3 right-3`)를 **호출부가 각자** 붙이고 있었습니다.
스토리북 목 버튼에는 있었지만 실제 `WishlistButton`에는 없어서, 실서비스에서만 하트가 이미지 위가 아니라 문서 흐름에 그려졌습니다.

```tsx
{
  wishlistSlot && (
    <div className="absolute top-3 right-3 z-10">{wishlistSlot}</div>
  );
}
```

레이아웃의 주인(카드)이 슬롯 위치를 책임지도록 옮겼습니다.

## 후속 — `recommendationReasons` 삭제 (2026-08-05)

백엔드 커밋 `03ed35c`("관광 상세와 일정 API 계약 보정")에서 `TourismContentDto.recommendationReasons`(`List<String>`)가 삭제되고 `recommendationScore`만 남았습니다.
프론트 타입에서도 제거하고 mock 데이터 2곳(`tourism-content-card.stories.tsx`, `tourism-content-carousel.stories.tsx`)을 정리했습니다.
렌더링에 안 쓰이고 있어 화면 버그는 아니었지만, **타입이 실제 응답과 어긋난 상태**였습니다.
