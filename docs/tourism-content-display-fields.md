# 관광 콘텐츠 타입별 노출 필드

- **확인**: 2026-09-05 · **최종 확인**: 2026-09-05
- **대상 화면**: 관광콘텐츠 상세 페이지(구현됨, `widgets/tourism-content-detail`) · 일정설계 페이지 내 모달(구현예정)
- **소스**: `GET /api/v1/tourism/contents/{contentId}` → [api-spec.md "2. 관광 콘텐츠 통합 상세 조회"](../../backend/docs/api-spec.md)
- 두 화면 모두 관광타입(`contentTypeId`)에 따라 `intro`·`details` 중 보여줄 항목이 다릅니다. 이 문서는 **어떤 필드를 화면에 쓸지**의 결정 기록이라 화면을 수정·구현할 때마다 먼저 참고하고, 결정이 바뀌면 이 문서부터 갱신합니다.
- 응답에 있지만 아래 표에 없는 필드는 **화면에서 쓰지 않기로 결정한 필드**입니다. 전체 필드 목록은 항상 api-spec.md가 기준입니다.

---

## 공통 필드 (관광타입 무관)

| 응답 위치      | 필드                                                          | 비고                                                                                                              |
| -------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `common`       | `title`, `tel`, `homepage`, `firstImage`, `addr1`, `overview` | `firstImage`는 상세 갤러리 최상단에 우선 노출하고 `images[]`를 뒤에 이어붙임 (`images[]`가 비어 있는 콘텐츠 대응) |
| `images[]`     | `imageUrl`, `imageName`                                       | 실응답 필드는 이 외에 `copyrightTypeCode`, `serialNumber`, `thumbnailUrl`도 있으나 화면엔 안 씀                   |
| `satisfaction` | `totalScore`                                                  | 회원 미로그인 시 `null`                                                                                           |

### ⚠️ `images[]`의 `alt` 필드는 실존하지 않음 — 코드 수정 필요

현재 타입 [`DetailImage`](../src/entities/tourism-content/model/types.ts)가 `imageUrl` + `alt`로 선언돼 있고 [`tourism-content-detail-gallery.tsx`](../src/widgets/tourism-content-detail/ui/tourism-content-detail-gallery.tsx)도 `image?.alt`를 읽지만, 실제 응답을 확인한 결과 `alt`는 내려온 적이 없는 필드입니다. 항상 `undefined`라 `image?.alt ?? alt`(호출부가 넘긴 콘텐츠 제목)로만 폴백되고 있었습니다.

- **필요한 수정**: `DetailImage.alt` → `DetailImage.imageName`으로 교체 (대체 텍스트로 `imageName` 사용)
- 숙박 객실 이미지(`roomImage`)는 이 문제와 무관합니다 — 그쪽은 api-spec.md 기준 실제로 `imageUrl`/`alt`가 맞습니다.

---

## 관광타입별 `intro` / `details` 필드

`details[]`는 관광타입마다 모양이 다릅니다:

- **일반 타입**(관광지·문화시설·행사·레포츠·쇼핑·음식점): `{ serialNumber, infoName, infoText, fieldType }` 반복정보 배열
- **숙박(32)**: 위 모양이 아니라 **객실 정보 배열**(아래 표 참고)
- **여행코스(25)**: 하위 코스 배열이지만 이번 범위에서 노출 안 함

### 1. 관광지 `12`

| intro                                                                                                                                    | details                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `checkCreditCard`, `experienceGuide`, `heritage1`, `heritage2`, `heritage3`, `infoCenter`, `parking`, `restDate`, `useSeason`, `useTime` | `serialNumber`, `infoName`, `infoText`, `fieldType` (반복정보) |

### 2. 문화시설 `14`

| intro                                                                                                     | details |
| --------------------------------------------------------------------------------------------------------- | ------- |
| `checkCreditCard`, `discountInfo`, `infoCenter`, `parking`, `parkingFee`, `restDate`, `useFee`, `useTime` | 없음    |

### 3. 행사·공연·축제 `15`

| intro                                          | details |
| ---------------------------------------------- | ------- |
| `eventEndDate`, `eventPlace`, `eventStartDate` | 없음    |

### 4. 여행코스 `25`

| intro | details |
| ----- | ------- |
| 없음  | 없음    |

전용 레이아웃 필요 여부는 [todo/tourism-content-detail-followups.md](todo/tourism-content-detail-followups.md) 참고.

### 5. 레포츠 `28`

| intro                                                                                                   | details |
| ------------------------------------------------------------------------------------------------------- | ------- |
| `checkCreditCard`, `infoCenter`, `openPeriod`, `parkingFee`, `parking`, `restDate`, `useFee`, `useTime` | 없음    |

### 6. 숙박 `32`

| intro                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `accomCount`, `checkInTime`, `checkOutTime`, `checkCooking`, `infoCenter`, `parking`, `pickup`, `roomCount`, `reservationUrl`, `roomType`, `subFacility`, `barbecue`, `beverage`, `campfire`, `karaoke`, `publicBath`, `seminar`, `sports` |

`details[]` (객실 배열, 위 4가지 일반 타입과 모양이 다름):

`roomBaseCount`, `roomMaxCount`, `roomPeakSeasonWeekendMinFee`, `roomPeakSeasonWeekdayMinFee`, `roomOffSeasonWeekendMinFee`, `roomOffSeasonWeekdayMinFee`, `roomBathFacility`, `roomAirCondition`, `roomTv`, `roomPc`, `roomInternet`, `roomCable`, `roomRefrigerator`, `roomToiletries`, `roomSofa`, `roomCook`, `roomHairDryer`, `roomSizeSquareMeters`, `roomImages`, `roomCount`, `roomSizePyeong`, `roomTitle`, `roomCode`, `roomTable`, `roomHomeTheater`, `roomBath`, `roomIntro`

객실 이미지(`roomImages[]`, 즉 `RoomImage`): `imageUrl`, `alt`

전용 레이아웃 필요 여부는 [todo/tourism-content-detail-followups.md](todo/tourism-content-detail-followups.md) 참고.

### 7. 쇼핑 `38`

| intro                                                                                                 | details |
| ----------------------------------------------------------------------------------------------------- | ------- |
| `saleItem`, `restroom`, `restDate`, `parking`, `openTime`, `infoCenter`, `fairDay`, `checkCreditCard` | 없음    |

### 8. 음식점 `39`

| intro                                                                                                         | details |
| ------------------------------------------------------------------------------------------------------------- | ------- |
| `checkCreditCard`, `firstMenu`, `infoCenter`, `openTime`, `packing`, `parking`, `restDate`, `seat`, `smoking` | 없음    |

---

## 구현 참고 — 이 문서와 현재 코드의 차이

이 문서는 결정 기록이고, 아래는 문서 확정 시점(2026-09-05)에 아직 코드에 반영되지 않은 부분입니다. 구현하면서 항목을 지우세요.

- **`intro` 타입 미선언**: [`types.ts`](../src/entities/tourism-content/model/types.ts) 상단 주석대로 `TourismContentDetailResponse`에 `intro`가 아직 없습니다. 타입 8종(관광타입별 `IntroDetail`) 추가 필요.
- **`details[]` 렌더링 주석 처리됨**: [`tourism-content-detail-info.tsx`](../src/widgets/tourism-content-detail/ui/tourism-content-detail-info.tsx)에서 반복정보 렌더링이 "관광타입에 따라 보여줄 정보 확정 필요함"이라는 주석과 함께 꺼져 있습니다. 이 문서가 그 확정 내용입니다.
- **숙박 객실 목록 UI 없음**: `details[]`가 객실 배열일 때의 전용 컴포넌트가 없습니다.
- **`images[].alt` → `imageName` 교체 필요**: 위 "공통 필드" 절 참고.
- **일정설계 페이지 모달**: 아직 미구현. 구현 시 이 문서 기준으로 진행.
