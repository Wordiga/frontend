/**
 * 관광 콘텐츠 도메인 타입.
 *
 * 필드명은 백엔드 응답(`TourismContentDto`)을 그대로 따릅니다.
 * (api-spec.md "1. 관광 콘텐츠 목록 조회" 기준. 임의로 이름을 바꾸지 않습니다)
 */

/**
 * 메인 화면 구역. `POPULAR`(인기) / `SEASONAL`(시기별) / `RELATED`(연관 콘텐츠, 콘텐츠 상세
 * 화면) / `PERSONALIZED`(위시 기반 개인화, `/plan` 추천 탭 로그인 구획).
 *
 * `PERSONALIZED`의 `isWished`가 항상 `false`로 오던 백엔드 버그는 해결됐습니다
 * (백엔드 커밋 `9315847`, 2026-09-18 — docs/done/2026-09-21-personalized-iswished-backend-bug.md).
 */
export type TourismListType =
  "POPULAR" | "SEASONAL" | "RELATED" | "PERSONALIZED";

/** 관광타입 ID → 한글 라벨. (tourism-content-api.md의 contentTypeId 표) */
export const CONTENT_TYPE_LABEL: Record<string, string> = {
  "12": "관광지",
  "14": "문화시설",
  "15": "축제공연행사",
  "25": "여행코스",
  "28": "레포츠",
  "32": "숙박",
  "38": "쇼핑",
  "39": "음식점",
};

/** 목록 응답의 `theme`/`category`처럼 `{code, name}` 모양인 값 공통 타입. */
export interface CodeName {
  code: string;
  name: string;
}

/**
 * 일정설계 화면 상단 탭이 쓰는 화면 대분류 테마 코드.
 * (api-spec.md "관광 테마·카테고리 목록 조회")
 */
export type TourismThemeCode =
  "ATTRACTION_EXPERIENCE" | "LODGING" | "FOOD_CAFE";

/**
 * 콘텐츠 하나의 구조화된 비용 (2026-09-16 백엔드 커밋 `b670886`). `entities/plan`의
 * `PlanContent`에도 같은 모양이 별도로 선언돼 있습니다 — FSD상 entities끼리 서로
 * import할 수 없어 의도적으로 중복합니다(`docs/todo/minor-cleanups.md` 5번 참고).
 */
export interface ContentCost {
  /** 과금 단위 1개의 금액. */
  unitAmount: number;
  unit: "PERSON" | "ROOM" | "GROUP";
  /** 참가 인원 또는 객실·그룹 수량. */
  quantity: number;
  /** `unitAmount * quantity`. */
  totalAmount: number;
  /** `totalAmount`를 참가 인원으로 나눈 1인 분담 금액 — 이 타입의 `estimatedCost`와
   * 같은 값입니다(둘 다 1인 기준). */
  perPersonShare: number;
  currency: string;
  source: "TOUR_API" | "DEFAULT" | null;
}

export interface TourismContentSummary {
  contentId: string;
  contentTypeId: string;
  title: string;
  addr1: string | null;
  firstImage: string | null;
  /**
   * 2026-09-07부터 실제 코드가 내려옵니다(이전엔 항상 `null`이었음 —
   * checklist/backend-pending.md A-7 해결됨). 여전히 `null`일 수 있어 옵셔널로 둡니다.
   */
  lDongSignguCd: string | null;
  mapx: number | null;
  mapy: number | null;
  /** 관광타입 한글명. */
  categoryName: string | null;
  /**
   * 화면 대분류 테마. 일정설계 화면 상단 탭(관광지/체험·숙소·맛집/카페) 단일 선택 필터로 씁니다.
   * 정책에 없는 분류는 `null`.
   */
  theme: CodeName | null;
  /**
   * 신분류체계 기반 세부 카테고리. 일정설계 화면 하단 칩(다중 선택) 필터로 씁니다.
   * 정책에 없는 분류는 `null`.
   */
  category: CodeName | null;
  /**
   * 백엔드가 목록 정렬에 내부적으로 쓰는 값 — 화면 표시용이 아닙니다
   * (2026-09-21 사용자 확인, checklist/backend-pending.md C-3). "워크숍 적합도 %"는
   * `/plan` 카드·장소추가 row 모두 `satisfactionScore`를 씁니다.
   */
  recommendationScore: number;
  /**
   * 로그인 회원 기준 만족도(사유 포함). 원천 데이터가 모두 없으면 `null`, 비회원은
   * 항상 `null`. 목록 응답(`/tourism/contents`, `/tourism/contents/places`)은
   * 실제로 이 필드 없이 `satisfactionScore`만 내려온다(2026-09-22 실API 확인) —
   * `reasons`가 필요한 상세 화면(`tourism-content-detail-panel.tsx`)에서만 쓴다.
   */
  satisfaction: Satisfaction | null;
  /**
   * 목록 만족도 총점 (`satisfaction.totalScore`와 같은 값이어야 하지만, 목록
   * 응답에는 `satisfaction` 객체가 오지 않으므로 실질적으로 이 필드가 유일한
   * 소스다. 2026-09-21 백엔드 PR #54로 목록 응답에 추가됨 —
   * checklist/backend-pending.md C-3). `/plan` 카드·장소추가 row 모두 이 필드를 쓴다.
   */
  satisfactionScore: number | null;
  /** 현재 로그인 회원의 위시 등록 여부. 비회원은 항상 false. */
  isWished: boolean;
  /** 1인 예상 비용(원). 2026-09-12 백엔드 PR #47에서 추가된 필수 필드. */
  estimatedCost: number;
  /** 구조화된 비용. `cost.perPersonShare`가 `estimatedCost`와 같은 값입니다. */
  cost: ContentCost | null;
}

/** `GET /api/v1/tourism/categories` 응답 — 테마별 세부 카테고리 목록. */
export interface ThemeCategoryGroup {
  theme: CodeName;
  categories: CodeName[];
}

export interface TourismContentListResponse {
  items: TourismContentSummary[];
  page: number;
  size: number;
  hasNext: boolean;
  /**
   * 전체 후보 수·페이지 수 (2026-09-12 추가, checklist/backend-pending.md A-6
   * 해결됨). `type=RELATED`는 페이지네이션 대상이 아니라 둘 다 `null`입니다.
   */
  totalCount: number | null;
  totalPages: number | null;
}

export interface TourismContentListParams {
  type?: TourismListType;
  /**
   * 계절 정렬 기준 방문 월 (`YYYY-MM`). 없으면 백엔드가 현재 월을 사용합니다.
   * 2026-09-10~12엔 구분자 없는 `YYYYMM`이었다가 같은 날 병합된 PR #47로
   * `YYYY-MM`으로 되돌아왔습니다 — `entities/plan/model/types.ts`의
   * `visitMonth`와 같은 이력.
   */
  visitMonth?: string;
  keyword?: string;
  contentTypeId?: string;
  /** 일정설계 화면 상단 탭(단일 선택). */
  theme?: TourismThemeCode;
  /** 일정설계 화면 하단 칩(다중 선택). 비우면 테마 내 전체. */
  category?: string[];
  lDongSignguCd?: string;
  /** `type=RELATED`일 때 기준이 되는 콘텐츠 ID. */
  referenceContentId?: string;
  /**
   * 체류 일수(1~3). 2026-09-21 백엔드 PR #54로 추가 — 안 보내면 백엔드
   * 기본값으로 계산돼 상세 `satisfaction.totalScore`와 어긋날 수 있습니다
   * (checklist/backend-pending.md C-2). 검색바 `stayType` →
   * `toStayDays()`(`features/generate-plan/lib/search-condition-mapper.ts`)로
   * 변환해 전달하세요.
   */
  stayDays?: number;
  /** `true`이면 참가 인원을 수용할 수 있는 숙박 콘텐츠만 반환합니다. */
  capacitySatisfied?: boolean;
  /**
   * 숙박 수용 가능 여부(`capacitySatisfied`) 계산에 쓰는 인원. 기본 10.
   * 상세 조회와 마찬가지로 목록의 만족도 점수에는 영향을 주지 않습니다.
   */
  participantCount?: number;
  /**
   * 로그인 회원의 목록 만족도 산출에 쓰는 연령대 코드 (`10S`~`70S`).
   * 프론트 연령대 옵션(`20s`, `50s-plus` 등) → 이 코드로의 변환은
   * `features/generate-plan/lib/search-condition-mapper.ts`의
   * `toAgeGroupCodes()`를 재사용하세요 (변환 규칙을 한 곳에만 둡니다).
   */
  ageGroups?: string[];
  page?: number;
  size?: number;
}

/**
 * 일정 편집 "장소 추가" 목록 조회 파라미터 (`GET /tourism/contents/places`,
 * 백엔드 PR #53). 서버가 축제(`15`)·숙소(`32`)를 항상 제외해 내려주므로
 * `contentTypeId`/`theme`/`category` 필터가 없습니다.
 */
export interface TourismPlacesParams {
  /** `POPULAR`·`SEASONAL`·`PERSONALIZED`만 허용됩니다(백엔드가 그 외엔 400). */
  type?: "POPULAR" | "SEASONAL" | "PERSONALIZED";
  keyword?: string;
  lDongSignguCd?: string;
  page?: number;
  size?: number;
}

/** 축제·행사 목록 조회 파라미터 (api-spec.md "축제·행사 목록 조회"). */
export interface TourismFestivalsParams {
  /** 필수. YYYY-MM. 없으면 백엔드가 400을 반환합니다. */
  visitMonth: string;
  lDongSignguCd?: string;
  page?: number;
  /** 1~50. 기본 20. */
  size?: number;
}

/**
 * 콘텐츠 상세 조회 응답 (api-spec.md "2. 관광 콘텐츠 통합 상세 조회").
 *
 * 이 화면(Figma node-id=1578-9964, 1582-10239/10265)에서 실제로 쓰는 필드만
 * 선언합니다. 응답에는 `intro`(관광타입별 소개정보), `monthlyWeather`,
 * `seasonalImages`, `capacitySatisfied`도 더 있지만 이번 화면에서는 렌더링하지
 * 않아 타입에도 선언하지 않았습니다 — 그 값이 필요한 화면을 만들 때 함께
 * 추가하세요 (docs/issue/2026-08-19-wishlist-cache-coherence.md의 "타입에
 * 필드를 선언하지 않아 읽지 않았다" 실수를 반복하지 않기 위한 의도적 표시입니다).
 *
 * 목록 API처럼 로그인 상태로 조회하면 `isWished`가 채워집니다
 * (checklist/backend-pending.md A-5 해결됨).
 */
export interface CommonDetail {
  contentId: string;
  contentTypeId: string;
  title: string;
  tel: string | null;
  homepage: string | null;
  firstImage: string | null;
  addr1: string | null;
  addr2: string | null;
  mapx: number | null;
  mapy: number | null;
  overview: string | null;
  lDongSignguCd: string | null;
}

/** 관광타입 공통 반복정보 (여행코스 하위 콘텐츠 항목은 이번 화면에서 다루지 않습니다). */
export interface DetailInfo {
  serialNumber: number | null;
  infoName: string | null;
  infoText: string | null;
  fieldType: string | null;
}

/** 숙박 객실 이미지 (api-spec.md "객실 이미지 RoomImage"). */
export interface RoomImage {
  imageUrl: string;
  alt: string | null;
}

/**
 * 숙박 객실 반복정보 (api-spec.md "Response Body - DetailInfo, 숙박 객실").
 *
 * 응답에는 시설 여부 플래그(`roomBathFacility` 등) 같은 필드가 더 있지만, 객실 정보
 * UI 목업(Figma node-id=2509-18593/2545-9622)에 나온 필드만 선언합니다.
 *
 * api-spec 표는 요금·면적을 `BigDecimal`/`Long`으로 적어놨지만, Response Example의
 * 실제 JSON은 전부 문자열로 옵니다(`"roomCount": "10"` 등) — 이 코드베이스가 날짜·
 * 플래그 필드에서 이미 확인한 "TourAPI는 스펙 타입과 무관하게 문자열로 내려준다"
 * 패턴과 같아 전부 `string | null`로 선언합니다.
 */
export interface RoomDetail {
  roomTitle: string | null;
  roomBaseCount: string | null;
  roomMaxCount: string | null;
  roomSizeSquareMeters: string | null;
  roomOffSeasonWeekdayMinFee: string | null;
  roomOffSeasonWeekendMinFee: string | null;
  roomPeakSeasonWeekdayMinFee: string | null;
  roomPeakSeasonWeekendMinFee: string | null;
  roomImages: RoomImage[];
}

export interface DetailImage {
  imageUrl: string;
  /**
   * 대체 텍스트로 쓰는 이미지명.
   *
   * 이전에는 `alt`로 선언돼 있었지만 **응답에 없는 필드**였습니다
   * (항상 undefined로 폴백만 타고 있었음) → docs/tourism-content-display-fields.md
   */
  imageName?: string | null;
}

export interface SatisfactionScoreComponent {
  score: number;
  weight: number;
  /** 원천 데이터가 없어 중립값(50)을 대신 채운 경우 true. */
  imputed: boolean;
  reason: string | null;
  source: string | null;
}

export interface Satisfaction {
  totalScore: number;
  popularityScore: SatisfactionScoreComponent;
  ageFitScore: SatisfactionScoreComponent;
  stayFitScore: SatisfactionScoreComponent;
  comfortScore: SatisfactionScoreComponent;
  /** 만족도 계산 시각. */
  calculatedAt: string;
  reasons: string[];
}

/**
 * 관광타입별 소개정보(`intro`).
 *
 * 백엔드는 관광타입마다 **모양이 다른 객체 하나**를 내려줍니다
 * (api-spec.md의 `IntroDetail` 표 8개). 타입별로 인터페이스를 쪼개면
 * 판별자(discriminant)가 없어 좁힐 수가 없으므로, **전부 선택적 필드 하나**로
 * 선언하고 어떤 타입에서 어떤 필드를 쓸지는
 * `lib/intro-display.ts`의 표가 책임집니다.
 *
 * 여기 선언한 것은 **화면에서 쓰기로 결정한 필드만**입니다
 * → docs/tourism-content-display-fields.md (응답에는 더 많은 필드가 있습니다)
 */
export interface TourismContentIntro {
  // 공통적으로 여러 타입에 나타나는 필드
  checkCreditCard?: string | null;
  infoCenter?: string | null;
  parking?: string | null;
  parkingFee?: string | null;
  restDate?: string | null;
  useTime?: string | null;
  useFee?: string | null;
  openTime?: string | null;

  // 관광지 12
  experienceGuide?: string | null;
  heritage1?: string | null;
  heritage2?: string | null;
  heritage3?: string | null;
  useSeason?: string | null;

  // 문화시설 14
  discountInfo?: string | null;

  // 행사·공연·축제 15
  eventStartDate?: string | null;
  eventEndDate?: string | null;
  eventPlace?: string | null;

  // 레포츠 28
  openPeriod?: string | null;

  // 숙박 32
  accomCount?: string | null;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  checkCooking?: string | null;
  pickup?: string | null;
  roomCount?: string | null;
  reservationUrl?: string | null;
  roomType?: string | null;
  subFacility?: string | null;
  barbecue?: string | null;
  beverage?: string | null;
  campfire?: string | null;
  karaoke?: string | null;
  publicBath?: string | null;
  seminar?: string | null;
  sports?: string | null;

  // 쇼핑 38
  saleItem?: string | null;
  restroom?: string | null;
  fairDay?: string | null;

  // 음식점 39
  firstMenu?: string | null;
  packing?: string | null;
  seat?: string | null;
  smoking?: string | null;
}

export interface TourismContentDetailResponse {
  common: CommonDetail;
  /** 숙박(contentTypeId `"32"`)은 `RoomDetail[]`. 판별자가 없으니 읽는 쪽에서
   * `contentTypeId`로 캐스팅해 좁힙니다(`TourismContentIntro`와 같은 이유). */
  details: DetailInfo[] | RoomDetail[];
  images: DetailImage[];
  /** 관광타입별 소개정보. 타입에 따라 채워지는 필드가 다릅니다. */
  intro: TourismContentIntro | null;
  /**
   * `visitMonth`·`ageGroups`에 따라 값이 달라집니다. `participantCount`는
   * 영향을 주지 않습니다 (checklist/planning-design-pending.md 참고).
   */
  satisfaction: Satisfaction | null;
  /**
   * 로그인 상태로 조회했을 때만 채워집니다(checklist/backend-pending.md A-5
   * 해결됨) — 비로그인 조회는 `undefined`로 오므로 화면은 여전히 `?? false`로
   * 다룹니다. 최초 진입 이후의 토글은 서버값 재조회 없이 로컬 상태로 반영합니다
   * (docs/problem/wishlist-toggle-residual-risks.md 3번 — 이유는 캐시 부재가
   * 아니라 같은 콘텐츠가 상세 화면에 중복 렌더되지 않는다는 전제).
   */
  isWished?: boolean;
}

/** 충청남도 시군구 (api-spec.md "충청남도 시군구 목록 조회"). 천안시 동남구·서북구를 구분한 16개 항목. */
export interface SigunguArea {
  code: string;
  name: string;
}

export interface TourismContentDetailParams {
  /** 집중률·계절 사진 판단 기준 월 (`YYYY-MM`). 없으면 백엔드가 현재 월을 사용합니다. */
  visitMonth?: string;
  /**
   * 숙박 콘텐츠의 수용 가능 여부(`capacitySatisfied`) 계산에만 쓰이는 인원.
   * 만족도(`satisfaction`) 점수에는 반영되지 않습니다 (api-spec.md a71e639 명시).
   */
  participantCount?: number;
  /** `10S`~`70S`. 아직 프론트 연령대(`20s`, `50s-plus` 등) → 백엔드 코드 매핑이
   *  정해지지 않아(checklist/planning-design-pending.md B-1) 보내지 않습니다. */
  ageGroups?: string[];
}
