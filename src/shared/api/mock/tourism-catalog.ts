/**
 * 🔴 임시 목 모드 공용 데이터 (docs/problem/backend-full-mock-mode.md)
 *
 * 관광 콘텐츠 목 시드 데이터입니다. `entities/tourism-content`(목록·상세·시군구 목)와
 * `entities/wish`(위시 등록 시 콘텐츠 스냅샷), `features/generate-plan`(일정 생성)이
 * 전부 같은 콘텐츠 카탈로그를 봐야 화면 간 데이터가 어긋나지 않아서 여기(shared)에
 * 둡니다 — entities끼리는 서로 import할 수 없는 FSD 규칙 때문입니다
 * (CLAUDE.md "No cross-slice imports within the same layer").
 *
 * 여기 선언한 타입은 각 entity의 실제 타입(`TourismContentSummary` 등)과 필드가
 * 동일하도록 맞췄습니다 — 그래서 각 entity의 mock 파일에서 그대로 반환해도
 * 구조적으로 타입이 맞습니다. 실 API가 돌아오면 이 파일과 이를 참조하는
 * `*-mock.ts` 파일들을 통째로 지우면 됩니다.
 *
 * **시군구(17) × 관광타입(8) 조합마다 여러 건씩 만듭니다** — 일정설계 화면에서
 * 특정 지역 + 특정 테마(탭)를 같이 골라도 결과가 비어 보이지 않게 하려는 목적입니다
 * (탭 하나당 대표 관광타입 1개만 조회하므로, 그 타입이 지역마다 몇 건은 있어야 함).
 */

export interface MockSatisfactionScoreComponent {
  score: number;
  weight: number;
  imputed: boolean;
  reason: string | null;
  source: string | null;
}

export interface MockSatisfaction {
  totalScore: number;
  popularityScore: MockSatisfactionScoreComponent;
  ageFitScore: MockSatisfactionScoreComponent;
  stayFitScore: MockSatisfactionScoreComponent;
  comfortScore: MockSatisfactionScoreComponent;
  calculatedAt: string;
  /**
   * 점수 높은 구성요소 최대 2개를 문장으로 만든 배열 (2026-09-12 실 API 추가
   * 필드, `TourismSatisfactionService.reasons()`). 네 구성요소가 전부
   * imputed면 실제로도 빈 배열이 옵니다 — mock도 그 가능성을 재현하려면
   * 아래 값 대신 `[]`를 넣어 확인하세요.
   */
  reasons: string[];
}

export interface MockCodeName {
  code: string;
  name: string;
}

export interface MockThemeCategoryGroup {
  theme: MockCodeName;
  categories: MockCodeName[];
}

/** `entities/plan`·`entities/tourism-content`의 `ContentCost`와 같은 모양(mock 전용 이름). */
export interface MockContentCost {
  unitAmount: number;
  unit: "PERSON" | "ROOM" | "GROUP";
  quantity: number;
  totalAmount: number;
  perPersonShare: number;
  currency: string;
  source: "TOUR_API" | "DEFAULT" | null;
}

/** `entities/tourism-content`의 `RoomImage`와 같은 모양(mock 전용 이름). */
export interface MockRoomImage {
  imageUrl: string;
  alt: string | null;
}

/** `entities/tourism-content`의 `RoomDetail`과 같은 모양(mock 전용 이름). */
export interface MockRoomDetail {
  roomTitle: string | null;
  roomBaseCount: string | null;
  roomMaxCount: string | null;
  roomSizeSquareMeters: string | null;
  roomOffSeasonWeekdayMinFee: string | null;
  roomOffSeasonWeekendMinFee: string | null;
  roomPeakSeasonWeekdayMinFee: string | null;
  roomPeakSeasonWeekendMinFee: string | null;
  roomImages: MockRoomImage[];
}

export interface MockTourismContentSummary {
  contentId: string;
  contentTypeId: string;
  title: string;
  addr1: string;
  firstImage: string | null;
  /** 2026-09-07부터 실제 코드를 채웁니다 (이전엔 항상 null이었음). */
  lDongSignguCd: string;
  mapx: number;
  mapy: number;
  categoryName: string | null;
  theme: MockCodeName | null;
  category: MockCodeName | null;
  recommendationScore: number;
  satisfaction: MockSatisfaction | null;
  /** `satisfaction?.totalScore ?? null`과 같은 값 (실 API 2026-09-21 PR #54 추가 필드). */
  satisfactionScore: number | null;
  isWished: boolean;
  /** 1인 예상 비용(원). 2026-09-12 실 API 추가 필드. */
  estimatedCost: number;
  /** 구조화된 비용 (2026-09-16 백엔드 커밋 `b670886`). */
  cost: MockContentCost | null;
}

export interface MockTourismContentIntro {
  [key: string]: string | undefined;
}

export interface SigunguAreaSeed {
  code: string;
  name: string;
}

/** 충청남도 시군구 — 실제 `GET /api/v1/tourism/contents/sigungu` 응답과 같은 모양. */
export const SIGUNGU_LIST: SigunguAreaSeed[] = [
  { code: "130", name: "천안시" },
  { code: "131", name: "천안시 동남구" },
  { code: "133", name: "천안시 서북구" },
  { code: "150", name: "공주시" },
  { code: "180", name: "보령시" },
  { code: "200", name: "아산시" },
  { code: "210", name: "서산시" },
  { code: "230", name: "논산시" },
  { code: "250", name: "계룡시" },
  { code: "270", name: "당진시" },
  // 2026-09-14: 아래 7개 군(郡)은 예전엔 "20씩 증가"하는 가짜 순번(310~430)이었으나,
  // 실제 법정동코드(행정안전부 공개 코드 + 백엔드 `TourismResponseMappingUnitTest`
  // 등 자체 테스트 데이터와 교차검증 완료 — docs/checklist/backend-pending.md A-11)로
  // 교체했습니다. 시(市) 8곳(130~270)은 원래도 실제 코드와 일치해 그대로 둡니다.
  { code: "710", name: "금산군" },
  { code: "760", name: "부여군" },
  { code: "770", name: "서천군" },
  { code: "790", name: "청양군" },
  { code: "800", name: "홍성군" },
  { code: "810", name: "예산군" },
  { code: "825", name: "태안군" },
];

/** 시군구 중심 좌표 — 마커가 지도에 흩어져 보이도록. */
const SIGUNGU_CENTER: Record<string, { mapx: number; mapy: number }> = {
  "130": { mapx: 127.1139, mapy: 36.8151 },
  "131": { mapx: 127.1487, mapy: 36.7899 },
  "133": { mapx: 127.1023, mapy: 36.8506 },
  "150": { mapx: 127.119, mapy: 36.4465 },
  "180": { mapx: 126.6127, mapy: 36.3333 },
  "200": { mapx: 127.0043, mapy: 36.7898 },
  "210": { mapx: 126.4503, mapy: 36.7848 },
  "230": { mapx: 127.0987, mapy: 36.1872 },
  "250": { mapx: 127.2487, mapy: 36.2745 },
  "270": { mapx: 126.6459, mapy: 36.8894 },
  "710": { mapx: 127.4881, mapy: 36.1089 },
  "760": { mapx: 126.9099, mapy: 36.2756 },
  "770": { mapx: 126.6919, mapy: 36.0803 },
  "790": { mapx: 126.8022, mapy: 36.459 },
  "800": { mapx: 126.6608, mapy: 36.6014 },
  "810": { mapx: 126.6509, mapy: 36.6809 },
  "825": { mapx: 126.2979, mapy: 36.7455 },
};

const CATEGORY_NAME: Record<string, string> = {
  "12": "관광지",
  "14": "문화시설",
  "15": "행사/공연/축제",
  "25": "여행코스",
  "28": "레포츠",
  "32": "숙박",
  "38": "쇼핑",
  "39": "음식점",
};

/** 목록·상세·장바구니가 조회하는 관광타입 8종 전부 — 지역×타입 조합 생성에 씁니다. */
const CONTENT_TYPE_IDS = Object.keys(CATEGORY_NAME);

/**
 * 관광타입별 기본 비용 정책. 실 백엔드 `PlanCostPolicy.DEFAULTS`
 * (backend/src/main/java/com/wordiga/plan/service/PlanCostPolicy.java)를 그대로
 * 옮긴 값입니다 — 임의로 지어낸 가격이 아니라 실제 fallback 정책과 일치시켜야
 * `TourismContentSummary.cost`/`PlanContent.cost`(PUT 시 신규 콘텐츠 기본값)가
 * 실 API와 같은 값을 보여줍니다.
 */
const PLAN_COST_DEFAULTS: Record<
  string,
  { amount: number; unit: MockContentCost["unit"]; category: string }
> = {
  "12": { amount: 10_000, unit: "PERSON", category: "관광지" },
  "14": { amount: 10_000, unit: "PERSON", category: "문화시설" },
  "15": { amount: 20_000, unit: "PERSON", category: "축제/행사" },
  "25": { amount: 0, unit: "GROUP", category: "여행코스" },
  "28": { amount: 30_000, unit: "PERSON", category: "레포츠" },
  "32": { amount: 100_000, unit: "ROOM", category: "숙박" },
  "38": { amount: 0, unit: "GROUP", category: "쇼핑" },
  "39": { amount: 15_000, unit: "PERSON", category: "음식점" },
};
const PLAN_COST_DEFAULT_FALLBACK = {
  amount: 0,
  unit: "GROUP" as const,
  category: "기타",
};

/** `PLAN_COST_DEFAULTS`가 매긴 카테고리명. `estimatedBudget.breakdown` 집계에 씁니다. */
export function mockCostCategory(contentTypeId: string | null): string {
  const entry = contentTypeId ? PLAN_COST_DEFAULTS[contentTypeId] : undefined;
  return entry?.category ?? PLAN_COST_DEFAULT_FALLBACK.category;
}

/**
 * 백엔드 `PlanCostPolicy.defaultEstimate()`를 미러링 — 관광타입 기본값만으로
 * (콘텐츠 상세 조회 없이) 즉시 계산되는 비용입니다. `PUT /plans/{planId}/contents`가
 * 새로 담긴 콘텐츠에 AI 재계산을 기다리지 않고 바로 채워주는 값이 이 경로입니다.
 *
 * `varianceSeed`는 실제 백엔드엔 없는 mock 전용 장식입니다 — 카탈로그를 만들 때
 * 같은 관광타입 콘텐츠끼리 가격이 전부 똑같아 보이지 않도록 순번만큼 소액
 * (0/1000/2000원)을 더합니다. `unitAmount`에 더한 뒤 수량·총액·1인 몫을 계산해서
 * `unitAmount * quantity === totalAmount` 같은 내부 정합성은 그대로 유지됩니다.
 * PUT 시점의 신규 콘텐츠 기본값 계산(장식이 필요 없는 실제 동작)은 인자를 생략해
 * `varianceSeed = 0`으로 호출하세요.
 */
export function defaultMockContentCost(
  contentTypeId: string | null,
  participantCount: number,
  varianceSeed = 0,
): MockContentCost {
  const entry =
    (contentTypeId ? PLAN_COST_DEFAULTS[contentTypeId] : undefined) ??
    PLAN_COST_DEFAULT_FALLBACK;
  const unitAmount =
    entry.amount + (entry.amount > 0 ? (varianceSeed % 3) * 1000 : 0);
  const quantity = entry.unit === "PERSON" ? participantCount : 1;
  const totalAmount = unitAmount * quantity;
  return {
    unitAmount,
    unit: entry.unit,
    quantity,
    totalAmount,
    perPersonShare: Math.trunc(totalAmount / Math.max(1, participantCount)),
    currency: "KRW",
    source: "DEFAULT",
  };
}

/**
 * 화면 대분류 테마·세부 카테고리 (api-spec.md "관광 테마·카테고리 목록 조회").
 * `GET /api/v1/tourism/categories` 목이 그대로 반환하고, 목록 아이템의
 * `theme`/`category`도 여기서 골라 씁니다 — 일정설계 화면의 상단 탭(테마,
 * 단일 선택)·하단 칩(카테고리, 다중 선택) 필터가 이 표에 맞춰 동작합니다.
 */
export const MOCK_THEME_CATEGORY_GROUPS: MockThemeCategoryGroup[] = [
  {
    theme: { code: "ATTRACTION_EXPERIENCE", name: "관광지/체험" },
    categories: [
      { code: "EV", name: "축제/공연/행사" },
      { code: "EX", name: "체험관광" },
      { code: "HS", name: "역사관광" },
      { code: "LS", name: "레저스포츠" },
      { code: "NA", name: "자연관광" },
      { code: "SH", name: "쇼핑" },
      { code: "VE", name: "문화관광" },
    ],
  },
  {
    theme: { code: "LODGING", name: "숙소" },
    // 캠핑(`AC05`)은 원래 여기 있었지만, 실 API로 확인해보니 캠핑 콘텐츠는
    // `contentTypeId=32`(숙박)가 아니라 `28`(레포츠)로 내려와 숙소 목록에
    // 섞이지 않습니다(사용자 확인, checklist/backend-pending.md C-4) — 뺐습니다.
    categories: [
      { code: "AC01", name: "호텔" },
      { code: "AC02", name: "콘도미니엄" },
      { code: "AC03", name: "펜션/민박" },
      { code: "AC04", name: "모텔" },
      { code: "AC06", name: "호스텔" },
    ],
  },
  {
    theme: { code: "FOOD_CAFE", name: "맛집/카페" },
    categories: [
      { code: "FD01", name: "한식" },
      { code: "FD020100", name: "중식" },
      { code: "FD020200", name: "일식" },
      { code: "FD020300", name: "양식" },
      { code: "FD020400", name: "기타외국식" },
      { code: "FD020500", name: "퓨전음식" },
      { code: "FD03", name: "간이음식" },
      { code: "FD04", name: "주점" },
      { code: "FD05", name: "카페" },
    ],
  },
];

/**
 * 관광타입 ID → 테마. 기존 `widgets/plan-design/model/plan-tabs.ts`가 쓰던
 * "관광지/체험 = 12·14·15·25·28·38 묶음" 그룹과 같습니다 — 이제 그 묶음을
 * 백엔드가 `theme`로 직접 내려주므로 프론트가 더 이상 묶지 않아도 됩니다.
 */
const CONTENT_TYPE_THEME: Record<string, MockCodeName> = {
  "12": MOCK_THEME_CATEGORY_GROUPS[0].theme,
  "14": MOCK_THEME_CATEGORY_GROUPS[0].theme,
  "15": MOCK_THEME_CATEGORY_GROUPS[0].theme,
  "25": MOCK_THEME_CATEGORY_GROUPS[0].theme,
  "28": MOCK_THEME_CATEGORY_GROUPS[0].theme,
  "38": MOCK_THEME_CATEGORY_GROUPS[0].theme,
  "32": MOCK_THEME_CATEGORY_GROUPS[1].theme,
  "39": MOCK_THEME_CATEGORY_GROUPS[2].theme,
};

function categoriesOfTheme(themeCode: string): MockCodeName[] {
  return (
    MOCK_THEME_CATEGORY_GROUPS.find((group) => group.theme.code === themeCode)
      ?.categories ?? []
  );
}

/**
 * 관광타입 ID → 의미상 그럴듯한 카테고리 코드 후보.
 *
 * 테마의 카테고리 전체를 무작위로 돌리면 "축제"인데 "역사관광"으로 표시되는 식의
 * 어색한 조합이 나옵니다. 숙박·음식점만 원래도 세부 유형이 다양해 테마 카테고리
 * 전체를 그대로 후보로 씁니다(위 `undefined` → 폴백).
 */
const CONTENT_TYPE_CATEGORY_CODES: Record<string, string[]> = {
  "12": ["NA", "HS", "VE"], // 관광지 → 자연·역사·문화관광
  "14": ["VE", "EX"], // 문화시설 → 문화·체험관광
  "15": ["EV"], // 행사·공연·축제 → 축제/공연/행사
  "25": ["NA", "VE"], // 여행코스 → 자연·문화관광
  "28": ["LS"], // 레포츠 → 레저스포츠
  "38": ["SH"], // 쇼핑 → 쇼핑
};

interface MockSeed {
  title: string;
  contentTypeId: string;
  intro: MockTourismContentIntro;
  homepage?: string;
  tel?: string;
  /**
   * 일정 콘텐츠 카드 비용(`PlanContent.estimatedCost`, api-spec.md 7)을 흉내 낼 때 쓰는
   * 1인(또는 객실)당 요금. `0`이면 무료 — `PlanCostPolicy`의 실제 로직(타입별 기본값:
   * 관광지·문화시설 10,000원, 축제 20,000원, 레포츠 30,000원, 숙박 100,000원/객실,
   * 음식점 15,000원, 여행코스·쇼핑 0원)을 참고해 타입마다 그럴듯한 값을 골랐고, 이미
   * `intro.useFee`에 적어둔 요금 텍스트가 있는 항목(백제문화체험박물관·안면도
   * 짚트랙)은 그 문구의 첫 금액과 일치시켰습니다. 생략하면 무료(0)로 취급합니다.
   */
  feePerUnit?: number;
  /** `"ROOM"`이면 참가인원을 2인 1실로 나눠 곱합니다(숙박 전용). 기본값 `"PERSON"`. */
  feeUnit?: "PERSON" | "ROOM";
  /** 숙박 전용 객실 목록(`TourismContentDetailResponse.details`). */
  details?: MockRoomDetail[];
}

/**
 * 관광타입별 상세정보 템플릿. **타입마다 6개씩**(={@link ITEMS_PER_REGION_TYPE})
 * 두어, 같은 시군구 안에서 같은 타입을 6건 봐도 서로 다른 이름·소개문이 나오도록
 * 했습니다 — 예전엔 타입당 1개(관광지만 2개)뿐이라 "n호점" 접미어만 다르고
 * 텍스트는 사실상 복붙이었습니다(2026-09-22 목 데이터 다양성 개선).
 *
 * 상세정보 규칙(`entities/tourism-content/lib/intro-display.ts`)의 갈래를
 * 지나가도록 값을 골랐습니다: `<br>`로 이어진 여러 줄, `/`로 나열된 요금,
 * `가능(최초 60분 무료)`처럼 붙어 오는 주차 문자열, `"0"`/`"1"` 여부 플래그,
 * 앵커 여러 개가 든 홈페이지, 연락처 없음(`infoCenter` 폴백) 등.
 */
const SEEDS: MockSeed[] = [
  {
    title: "상화원",
    contentTypeId: "12",
    // 유료 정원(관광지 기본값 10,000원과 별개로 실제 입장료가 있다고 가정).
    feePerUnit: 8000,
    homepage:
      '<a href="http://www.sanghwawon.com" target="_blank">http://www.sanghwawon.com</a><a href="https://instagram.com/sanghwawon">인스타그램</a><a href="https://pf.kakao.com/sanghwawon">카카오채널</a>',
    tel: "041-931-9200",
    intro: {
      useTime: "09:00 - 18:00<br>휴게 시간 12:00 - 13:00<br>입장 마감 17:00",
      restDate: "매주 월요일",
      useSeason: "3월 ~ 11월",
      experienceGuide: "한국식 정원 해설 프로그램(1일 2회)",
      parking:
        "가능(최초 60분 무료)<br>추가 요금 15분당 300원<br>대형버스 주차 시설 구비",
      infoCenter: "041-931-9200",
      checkCreditCard: "1",
      heritage1: "0",
      heritage2: "0",
      heritage3: "0",
    },
  },
  {
    title: "천흥사지 당간지주",
    contentTypeId: "12",
    // 무료(상시 개방된 야외 문화재 — 같은 타입 안에서도 유·무료가 섞이도록).
    feePerUnit: 0,
    tel: "041-521-5169",
    intro: {
      useTime: "상시 개방<br>기상 악화 시 출입이 제한될 수 있습니다.",
      restDate: "연중무휴",
      parking: "가능",
      infoCenter: "041-521-5169",
      heritage1: "1",
      heritage2: "0",
      heritage3: "0",
    },
  },
  {
    title: "백제문화체험박물관",
    contentTypeId: "14",
    // 아래 intro.useFee의 첫 금액("어른 7,000원")과 일치시켰습니다.
    feePerUnit: 7000,
    homepage:
      '<a href="https://www.baekje-museum.kr" target="_blank">https://www.baekje-museum.kr</a>',
    tel: "041-840-8290",
    intro: {
      useTime: "10:00 - 19:00<br>입장 마감 18:00",
      restDate: "매주 화요일",
      useFee:
        "어른 7,000원 / 청소년 5,000원 / 군인(하사 이하의 군인, 전투경찰) 1,500원 / 단체(20인 이상) 5,000원<br>문화가 있는 날은 전시 관람이 무료입니다.",
      discountInfo: "충남 도민 30% 할인",
      parking: "가능",
      parkingFee: "무료",
      infoCenter: "041-840-8290",
      checkCreditCard: "가능",
    },
  },
  {
    title: "천안흥타령춤축제",
    contentTypeId: "15",
    // 행사·축제 기본값(20,000원) — 이 타입엔 useFee 필드 자체가 없어 항상 기본값입니다.
    feePerUnit: 20000,
    homepage:
      '<a href="https://www.cheonanfestival.com" target="_blank">https://www.cheonanfestival.com</a><a href="https://blog.naver.com/cheonanfest">블로그</a>',
    tel: "041-900-7021",
    intro: {
      eventStartDate: "20261001",
      eventEndDate: "20261005",
      eventPlace: "천안종합운동장 및 천안삼거리공원 일대",
      useTime: "10:00 - 22:00<br>야간 공연은 19:00부터 시작합니다.",
      discountInfo: "사전 예매 10% 할인",
      infoCenter: "041-900-7021",
    },
  },
  {
    title: "백제 문화유산 순례길",
    contentTypeId: "25",
    // 무료(여행코스는 실제로도 기본값이 0원 — 도보 코스 자체는 요금이 없음).
    feePerUnit: 0,
    intro: {
      infoCenter: "041-830-2523",
    },
  },
  {
    title: "안면도 짚트랙",
    contentTypeId: "28",
    // 아래 intro.useFee의 첫 금액("1인 25,000원")과 일치시켰습니다.
    feePerUnit: 25000,
    intro: {
      useTime: "09:00 - 17:00",
      openPeriod: "3월 ~ 11월 (동절기 휴장)",
      restDate: "매주 수요일",
      useFee: "1인 25,000원 / 단체(20인 이상) 20,000원",
      parking: "주차 불가<br>인근 공영주차장을 이용해 주세요.",
      infoCenter: "041-673-2200",
      checkCreditCard: "1",
    },
  },
  {
    title: "신라스테이 천안",
    contentTypeId: "32",
    // 숙박 기본값(100,000원/객실)보다 조금 비싼 값 — 2인 1실 기준으로 곱합니다.
    feePerUnit: 120000,
    feeUnit: "ROOM",
    homepage:
      '<a href="https://www.shillastay.com/cheonan" target="_blank">https://www.shillastay.com/cheonan</a>',
    tel: "041-590-1000",
    intro: {
      checkInTime: "15:00",
      checkOutTime: "12:00",
      roomCount: "80",
      roomType: "스탠다드 / 프리미어 스탠다드 / 디럭스",
      parking: "가능",
      infoCenter: "041-590-1000",
      checkCooking: "0",
      pickup: "가능",
      barbecue: "1",
      beverage: "1",
      campfire: "0",
      karaoke: "0",
      publicBath: "1",
      seminar: "1",
      sports: "0",
      subFacility: "비즈니스센터, 피트니스센터, 세탁실",
    },
    // Figma 목업(node-id=2509-18593) 수치를 그대로 씀 + 검증용 케이스 추가:
    // 이미지 2장(라이트박스), 이미지 없음(빈 영역), 요금 없음(카드 자체 제외).
    details: [
      {
        roomTitle: "[클린형] 로얄",
        roomBaseCount: "6",
        roomMaxCount: "6",
        roomSizeSquareMeters: "181",
        roomOffSeasonWeekdayMinFee: "250000",
        roomOffSeasonWeekendMinFee: "290000",
        roomPeakSeasonWeekdayMinFee: "300000",
        roomPeakSeasonWeekendMinFee: "350000",
        roomImages: [
          {
            imageUrl: mockImageUrl("room-royal-1", 400, 300),
            alt: "로얄 객실 사진 1",
          },
          {
            imageUrl: mockImageUrl("room-royal-2", 400, 300),
            alt: "로얄 객실 사진 2",
          },
        ],
      },
      {
        roomTitle: "[클린형] 스위트 프레지덴셜 스위트 패밀리트윈",
        roomBaseCount: "5",
        roomMaxCount: "5",
        roomSizeSquareMeters: "148",
        roomOffSeasonWeekdayMinFee: "250000",
        roomOffSeasonWeekendMinFee: "290000",
        roomPeakSeasonWeekdayMinFee: "300000",
        roomPeakSeasonWeekendMinFee: "350000",
        roomImages: [
          {
            imageUrl: mockImageUrl("room-suite-1", 400, 300),
            alt: "스위트 객실 사진 1",
          },
        ],
      },
      {
        // 요금 정보가 없어 카드 자체가 노출되지 않아야 합니다(노출 정책 4).
        roomTitle: "[클린형] 비수기 미판매 특가형",
        roomBaseCount: "2",
        roomMaxCount: "2",
        roomSizeSquareMeters: "50",
        roomOffSeasonWeekdayMinFee: null,
        roomOffSeasonWeekendMinFee: null,
        roomPeakSeasonWeekdayMinFee: null,
        roomPeakSeasonWeekendMinFee: null,
        roomImages: [],
      },
      {
        roomTitle: "[클린형] 패밀리 분리형",
        roomBaseCount: "4",
        roomMaxCount: "4",
        roomSizeSquareMeters: "76",
        roomOffSeasonWeekdayMinFee: "250000",
        roomOffSeasonWeekendMinFee: "290000",
        roomPeakSeasonWeekdayMinFee: "300000",
        roomPeakSeasonWeekendMinFee: "350000",
        // 이미지가 없어 썸네일 영역 자체가 비어야 합니다(노출 정책 2).
        roomImages: [],
      },
    ],
  },
  {
    title: "예산 전통시장",
    contentTypeId: "38",
    // 무료(쇼핑은 실제로도 기본값이 0원 — 시장 입장 자체는 요금이 없음).
    feePerUnit: 0,
    tel: "041-339-8283",
    intro: {
      fairDay: "매월 5, 10일",
      openTime: "08:00 - 19:00",
      restDate: "연중무휴",
      saleItem: "농산물, 수산물, 건어물, 생활용품",
      parking: "가능(2시간 무료)<br>주말에는 임시 주차장이 함께 운영됩니다.",
      infoCenter: "041-339-8283",
      checkCreditCard: "1",
      restroom: "1",
    },
  },
  {
    title: "맛집",
    contentTypeId: "39",
    // 음식점 기본값(15,000원/인).
    feePerUnit: 15000,
    tel: "041-856-0093",
    intro: {
      openTime:
        "11:00 - 21:00<br>브레이크 타임 15:00 - 17:00<br>라스트 오더 20:30",
      restDate: "매주 화요일",
      firstMenu: "산채비빔밥",
      seat: "80석",
      discountInfo: "단체 10인 이상 10% 할인",
      parking: "가능",
      parkingFee: "무료",
      infoCenter: "041-856-0093",
      checkCreditCard: "1",
      packing: "1",
      smoking: "금연",
    },
  },

  // ── 12 관광지 추가 4건 ──────────────────────────────────────────
  {
    title: "마곡사",
    contentTypeId: "12",
    feePerUnit: 0,
    tel: "041-841-6220",
    intro: {
      useTime: "일출 - 일몰<br>템플스테이 신청 시 별도 안내",
      restDate: "연중무휴",
      useSeason: "사계절",
      parking: "가능(무료)<br>주말·성수기에는 진입로가 혼잡할 수 있습니다.",
      infoCenter: "041-841-6220",
      heritage1: "1",
      heritage2: "1",
      heritage3: "0",
    },
  },
  {
    title: "삽교호관광지",
    contentTypeId: "12",
    feePerUnit: 0,
    homepage:
      '<a href="http://sapgyoho.asan.go.kr" target="_blank">http://sapgyoho.asan.go.kr</a>',
    intro: {
      useTime: "상시 개방",
      restDate: "연중무휴",
      parking: "가능(무료)",
      infoCenter: "041-539-7642",
      heritage1: "0",
      heritage2: "0",
      heritage3: "0",
    },
  },
  {
    title: "칠갑산도립공원",
    contentTypeId: "12",
    feePerUnit: 0,
    tel: "041-940-2202",
    intro: {
      useTime: "상시 개방<br>탐방로 야간 통제 있음(일몰 후~일출 전)",
      restDate: "연중무휴",
      useSeason: "사계절(단풍철 10~11월 혼잡)",
      parking: "가능(무료)<br>주차 공간이 협소해 대형버스는 사전 문의 필요",
      infoCenter: "041-940-2202",
      heritage1: "0",
      heritage2: "0",
      heritage3: "0",
    },
  },
  {
    title: "간월암",
    contentTypeId: "12",
    feePerUnit: 0,
    intro: {
      useTime: "물때에 따라 도보 진입 가능 시간 상이(간조 전후 2시간)",
      restDate: "연중무휴",
      infoCenter: "041-664-7302",
      heritage1: "1",
      heritage2: "0",
      heritage3: "0",
    },
  },

  // ── 14 문화시설 추가 5건 ──────────────────────────────────────────
  {
    title: "국립공주박물관",
    contentTypeId: "14",
    feePerUnit: 0,
    homepage:
      '<a href="https://gongju.museum.go.kr" target="_blank">https://gongju.museum.go.kr</a>',
    tel: "041-850-6300",
    intro: {
      useTime: "09:00 - 18:00<br>매주 토요일 야간개장 09:00 - 21:00",
      restDate: "매주 월요일",
      useFee: "무료",
      parking: "가능(무료)",
      infoCenter: "041-850-6300",
      checkCreditCard: "가능",
    },
  },
  {
    title: "이응노미술관",
    contentTypeId: "14",
    feePerUnit: 3000,
    tel: "041-630-9232",
    intro: {
      useTime: "10:00 - 18:00<br>입장 마감 17:30",
      restDate: "매주 월요일, 1월 1일",
      useFee: "성인 3,000원 / 청소년 2,000원 / 어린이 1,000원",
      discountInfo: "홍성군민 50% 할인",
      parking: "가능(무료)",
      infoCenter: "041-630-9232",
      checkCreditCard: "가능",
    },
  },
  {
    title: "천안예술의전당",
    contentTypeId: "14",
    feePerUnit: 0,
    homepage:
      '<a href="https://cheonan.go.kr/art" target="_blank">https://cheonan.go.kr/art</a>',
    tel: "041-521-2743",
    intro: {
      useTime: "공연 일정에 따라 상이<br>대극장/소극장 별도 운영",
      restDate: "공연 없는 날 휴관",
      useFee: "공연별 상이(홈페이지 예매 안내 참고)",
      parking: "가능(무료)<br>공연 시작 1시간 전부터 혼잡",
      infoCenter: "041-521-2743",
      checkCreditCard: "가능",
    },
  },
  {
    title: "서산류방택천문기상과학관",
    contentTypeId: "14",
    feePerUnit: 3000,
    tel: "041-660-2801",
    intro: {
      useTime: "10:00 - 17:00<br>천체관측 프로그램은 야간 별도 운영",
      restDate: "매주 월요일",
      useFee: "성인 3,000원 / 청소년·어린이 2,000원",
      parking: "가능(무료)",
      infoCenter: "041-660-2801",
      checkCreditCard: "1",
    },
  },
  {
    title: "온양민속박물관",
    contentTypeId: "14",
    feePerUnit: 5000,
    homepage:
      '<a href="http://onyangmuseum.or.kr" target="_blank">http://onyangmuseum.or.kr</a>',
    tel: "041-542-6001",
    intro: {
      useTime: "09:00 - 17:30<br>입장 마감 17:00",
      restDate: "매주 화요일",
      useFee:
        "성인 5,000원 / 청소년 3,000원 / 어린이 2,000원<br>20인 이상 단체 20% 할인",
      parking: "가능(무료)",
      infoCenter: "041-542-6001",
      checkCreditCard: "가능",
    },
  },

  // ── 15 행사/공연/축제 추가 5건 ────────────────────────────────────
  {
    title: "보령머드축제",
    contentTypeId: "15",
    feePerUnit: 20000,
    homepage:
      '<a href="https://mudfestival.or.kr" target="_blank">https://mudfestival.or.kr</a><a href="https://instagram.com/boryeongmud">인스타그램</a>',
    tel: "041-930-3927",
    intro: {
      eventStartDate: "20260717",
      eventEndDate: "20260726",
      eventPlace: "대천해수욕장 일원",
      useTime: "10:00 - 22:00<br>머드체험존은 18:00까지 운영",
      infoCenter: "041-930-3927",
    },
  },
  {
    title: "한산모시문화제",
    contentTypeId: "15",
    feePerUnit: 20000,
    tel: "041-950-4224",
    intro: {
      eventStartDate: "20260605",
      eventEndDate: "20260608",
      eventPlace: "한산모시관 일원",
      useTime: "10:00 - 20:00",
      discountInfo: "사전 온라인 예매 10% 할인",
      infoCenter: "041-950-4224",
    },
  },
  {
    title: "금산인삼축제",
    contentTypeId: "15",
    feePerUnit: 20000,
    homepage:
      '<a href="https://ginsengfestival.co.kr" target="_blank">https://ginsengfestival.co.kr</a>',
    tel: "041-750-2192",
    intro: {
      eventStartDate: "20260925",
      eventEndDate: "20261004",
      eventPlace: "금산인삼약초거리 일원",
      useTime: "09:00 - 21:00",
      infoCenter: "041-750-2192",
    },
  },
  {
    title: "아산성웅이순신축제",
    contentTypeId: "15",
    feePerUnit: 20000,
    tel: "041-540-2543",
    intro: {
      eventStartDate: "20260427",
      eventEndDate: "20260501",
      eventPlace: "온양온천역 시민광장·현충사 일원",
      useTime: "10:00 - 21:00<br>야간 불꽃공연은 20:00부터",
      infoCenter: "041-540-2543",
    },
  },
  {
    title: "태안튤립축제",
    contentTypeId: "15",
    feePerUnit: 20000,
    homepage:
      '<a href="https://tulip.taean.go.kr" target="_blank">https://tulip.taean.go.kr</a>',
    tel: "041-670-2765",
    intro: {
      eventStartDate: "20260410",
      eventEndDate: "20260505",
      eventPlace: "천리포수목원 인근 튤립정원",
      useTime: "09:00 - 18:00",
      discountInfo: "태안군민 무료",
      infoCenter: "041-670-2765",
    },
  },

  // ── 25 여행코스 추가 5건 ──────────────────────────────────────────
  {
    title: "천안둘레길 태조산 구간",
    contentTypeId: "25",
    feePerUnit: 0,
    intro: { infoCenter: "041-521-2864" },
  },
  {
    title: "서산 마애삼존불 순례길",
    contentTypeId: "25",
    feePerUnit: 0,
    intro: { infoCenter: "041-660-2540" },
  },
  {
    title: "탑정호 출렁다리 코스",
    contentTypeId: "25",
    feePerUnit: 0,
    intro: { infoCenter: "041-746-8241" },
  },
  {
    title: "예당호 둘레길",
    contentTypeId: "25",
    feePerUnit: 0,
    intro: { infoCenter: "041-339-8930" },
  },
  {
    title: "꽃지해안 산책로",
    contentTypeId: "25",
    feePerUnit: 0,
    intro: { infoCenter: "041-670-2523" },
  },

  // ── 28 레포츠 추가 5건 ──────────────────────────────────────────
  {
    title: "삽교호 수상레저센터",
    contentTypeId: "28",
    feePerUnit: 35000,
    tel: "041-544-7788",
    intro: {
      useTime: "09:00 - 18:00(동절기 휴장)",
      openPeriod: "4월 ~ 10월",
      restDate: "매주 화요일",
      useFee: "수상스키 1회 35,000원 / 튜브보트 1인 20,000원",
      parking: "가능(무료)",
      infoCenter: "041-544-7788",
      checkCreditCard: "1",
    },
  },
  {
    title: "청양알프스마을 짚라인",
    contentTypeId: "28",
    feePerUnit: 28000,
    tel: "041-943-1300",
    intro: {
      useTime: "10:00 - 17:00",
      restDate: "매주 월요일(동절기 휴장 있음)",
      useFee: "1인 28,000원 / 단체(20인 이상) 24,000원",
      parking: "가능(무료)",
      infoCenter: "041-943-1300",
      checkCreditCard: "1",
    },
  },
  {
    title: "무창포 서핑스쿨",
    contentTypeId: "28",
    feePerUnit: 40000,
    intro: {
      useTime: "09:00 - 18:00",
      openPeriod: "5월 ~ 9월",
      useFee: "1일 강습 40,000원(장비 포함)",
      parking: "인근 공영주차장 이용",
      infoCenter: "041-931-4022",
    },
  },
  {
    title: "만리포 카이트서핑스쿨",
    contentTypeId: "28",
    feePerUnit: 60000,
    intro: {
      useTime: "09:00 - 17:00(기상 상황에 따라 변동)",
      openPeriod: "4월 ~ 10월",
      useFee: "체험강습 60,000원(2시간)",
      parking: "가능(무료)",
      infoCenter: "041-672-1004",
    },
  },
  {
    title: "골드파크 오토캠핑장",
    contentTypeId: "28",
    feePerUnit: 30000,
    tel: "041-753-8855",
    intro: {
      useTime: "체크인 15:00 / 체크아웃 11:00",
      restDate: "연중무휴",
      useFee: "사이트 1박 30,000원(전기 포함)",
      parking: "사이트 내 주차 가능",
      infoCenter: "041-753-8855",
      checkCreditCard: "1",
    },
  },

  // ── 32 숙박 추가 5건 ──────────────────────────────────────────
  {
    title: "아산스파비스리조트",
    contentTypeId: "32",
    feePerUnit: 150000,
    feeUnit: "ROOM",
    homepage:
      '<a href="https://spavis.co.kr" target="_blank">https://spavis.co.kr</a>',
    tel: "041-539-1000",
    intro: {
      checkInTime: "15:00",
      checkOutTime: "11:00",
      roomCount: "120",
      roomType: "스탠다드 / 디럭스 / 스파빌라",
      parking: "가능(무료)",
      infoCenter: "041-539-1000",
      checkCooking: "0",
      pickup: "불가",
      barbecue: "0",
      beverage: "1",
      campfire: "0",
      karaoke: "0",
      publicBath: "1",
      seminar: "1",
      sports: "0",
      subFacility: "온천스파, 실내수영장",
    },
  },
  {
    title: "안면도쏠비치리조트",
    contentTypeId: "32",
    feePerUnit: 180000,
    feeUnit: "ROOM",
    homepage:
      '<a href="https://solbeach.co.kr" target="_blank">https://solbeach.co.kr</a>',
    tel: "041-671-7000",
    intro: {
      checkInTime: "15:00",
      checkOutTime: "11:00",
      roomCount: "300",
      roomType: "오션뷰 스탠다드 / 패밀리 스위트",
      parking: "가능(무료)",
      infoCenter: "041-671-7000",
      checkCooking: "1",
      pickup: "불가",
      barbecue: "1",
      beverage: "1",
      campfire: "1",
      karaoke: "0",
      publicBath: "1",
      seminar: "0",
      sports: "1",
      subFacility: "워터파크, 프라이빗 비치",
    },
  },
  {
    title: "청양알프스마을펜션",
    contentTypeId: "32",
    feePerUnit: 100000,
    feeUnit: "ROOM",
    tel: "041-943-1301",
    intro: {
      checkInTime: "15:00",
      checkOutTime: "11:00",
      roomCount: "10",
      roomType: "펜션형 / 독채형",
      parking: "가능(무료)",
      infoCenter: "041-943-1301",
      checkCooking: "1",
      pickup: "가능",
      barbecue: "1",
      beverage: "0",
      campfire: "1",
      karaoke: "0",
      publicBath: "0",
      seminar: "0",
      sports: "0",
      subFacility: "바비큐장, 캠프파이어장",
    },
  },
  {
    title: "보령해수욕장비치텔",
    contentTypeId: "32",
    feePerUnit: 90000,
    feeUnit: "ROOM",
    tel: "041-934-2020",
    intro: {
      checkInTime: "16:00",
      checkOutTime: "11:00",
      roomCount: "40",
      roomType: "오션뷰 / 스탠다드",
      parking: "가능(무료)",
      infoCenter: "041-934-2020",
      checkCooking: "0",
      pickup: "불가",
      barbecue: "0",
      beverage: "0",
      campfire: "0",
      karaoke: "1",
      publicBath: "0",
      seminar: "0",
      sports: "0",
      subFacility: "노래방, 편의점",
    },
  },
  {
    title: "태안게스트하우스숲",
    contentTypeId: "32",
    feePerUnit: 60000,
    feeUnit: "ROOM",
    tel: "041-674-3322",
    intro: {
      checkInTime: "15:00",
      checkOutTime: "10:00",
      roomCount: "8",
      roomType: "도미토리 / 2인실",
      parking: "가능(무료)",
      infoCenter: "041-674-3322",
      checkCooking: "1",
      pickup: "가능",
      barbecue: "0",
      beverage: "1",
      campfire: "0",
      karaoke: "0",
      publicBath: "0",
      seminar: "0",
      sports: "0",
      subFacility: "공용 주방, 루프탑",
    },
  },

  // ── 38 쇼핑 추가 5건 ──────────────────────────────────────────
  {
    title: "천안중앙시장",
    contentTypeId: "38",
    feePerUnit: 0,
    tel: "041-551-5300",
    intro: {
      fairDay: "상설시장",
      openTime: "09:00 - 20:00",
      restDate: "매월 둘째·넷째 주 화요일",
      saleItem: "의류, 잡화, 농수산물",
      parking: "가능(1시간 무료)",
      infoCenter: "041-551-5300",
      checkCreditCard: "1",
      restroom: "1",
    },
  },
  {
    title: "공주산성시장",
    contentTypeId: "38",
    feePerUnit: 0,
    intro: {
      fairDay: "상설시장",
      openTime: "08:00 - 19:00",
      restDate: "연중무휴",
      saleItem: "농산물, 반찬, 분식",
      parking: "가능(무료)",
      infoCenter: "041-856-6141",
      checkCreditCard: "1",
      restroom: "1",
    },
  },
  {
    title: "온양온천전통시장",
    contentTypeId: "38",
    feePerUnit: 0,
    intro: {
      fairDay: "매월 4, 9일",
      openTime: "08:00 - 20:00",
      restDate: "연중무휴",
      saleItem: "농산물, 수산물, 온천용품",
      parking: "가능(2시간 무료)",
      infoCenter: "041-533-6912",
      checkCreditCard: "1",
    },
  },
  {
    title: "홍성전통시장",
    contentTypeId: "38",
    feePerUnit: 0,
    intro: {
      fairDay: "매월 1, 6일",
      openTime: "08:00 - 19:00",
      restDate: "연중무휴",
      saleItem: "한우, 새우젓, 농산물",
      parking: "가능(무료)",
      infoCenter: "041-630-1224",
      restroom: "1",
    },
  },
  {
    title: "서산동부시장",
    contentTypeId: "38",
    feePerUnit: 0,
    intro: {
      fairDay: "상설시장",
      openTime: "08:00 - 20:00",
      restDate: "매월 둘째 일요일",
      saleItem: "수산물, 건어물, 농산물",
      parking: "가능(1시간 무료)",
      infoCenter: "041-660-2645",
      checkCreditCard: "1",
      restroom: "1",
    },
  },

  // ── 39 음식점 추가 5건 ──────────────────────────────────────────
  {
    title: "병천순대타운",
    contentTypeId: "39",
    feePerUnit: 12000,
    tel: "041-563-0007",
    intro: {
      openTime: "09:00 - 21:00",
      restDate: "연중무휴",
      firstMenu: "병천순대국",
      seat: "60석",
      parking: "가능(무료)",
      infoCenter: "041-563-0007",
      checkCreditCard: "1",
      packing: "1",
      smoking: "금연",
    },
  },
  {
    title: "간월도어리굴젓마을",
    contentTypeId: "39",
    feePerUnit: 18000,
    intro: {
      openTime: "10:00 - 20:00<br>브레이크 타임 15:00 - 16:00",
      restDate: "매주 수요일",
      firstMenu: "어리굴젓 정식",
      seat: "40석",
      discountInfo: "포장 주문 5% 할인",
      parking: "가능(무료)",
      infoCenter: "041-663-4004",
      packing: "1",
      smoking: "금연",
    },
  },
  {
    title: "삽교읍곱창거리",
    contentTypeId: "39",
    feePerUnit: 16000,
    intro: {
      openTime: "11:00 - 23:00",
      restDate: "연중무휴",
      firstMenu: "돼지곱창구이",
      seat: "50석",
      parking: "가능(무료)",
      infoCenter: "041-335-4501",
      checkCreditCard: "1",
      smoking: "매장 앞 흡연구역",
    },
  },
  {
    title: "천북굴단지",
    contentTypeId: "39",
    feePerUnit: 25000,
    intro: {
      openTime: "10:00 - 21:00",
      restDate: "연중무휴(기상 악화 시 휴무)",
      firstMenu: "굴구이 1인 세트",
      seat: "100석",
      parking: "가능(무료)<br>주말에는 인근 공영주차장 이용",
      infoCenter: "041-934-1077",
      checkCreditCard: "1",
      packing: "0",
      smoking: "금연",
    },
  },
  {
    title: "홍성새조개마을",
    contentTypeId: "39",
    feePerUnit: 30000,
    intro: {
      openTime: "11:00 - 22:00",
      restDate: "매주 월요일",
      firstMenu: "새조개 샤브샤브",
      seat: "70석",
      discountInfo: "단체 10인 이상 예약 시 서비스 안주 제공",
      parking: "가능(무료)",
      infoCenter: "041-642-9911",
      checkCreditCard: "1",
      packing: "0",
      smoking: "금연",
    },
  },
];

/** 관광타입 ID → 그 타입의 시드 템플릿(들). 8개 타입 전부 6개씩(={@link ITEMS_PER_REGION_TYPE}). */
const SEEDS_BY_TYPE: Record<string, MockSeed[]> = SEEDS.reduce(
  (map, seed) => {
    (map[seed.contentTypeId] ??= []).push(seed);
    return map;
  },
  {} as Record<string, MockSeed[]>,
);

/**
 * `picsum.photos`의 시드 기반 랜덤 이미지. 문자열 시드마다 다른 사진이 고정으로
 * 나와서 **콘텐츠마다 서로 다른 사진**을 쉽게 만들 수 있습니다(`next.config.ts`
 * `remotePatterns`에 등록됨). 실 TourAPI 이미지 호스트(`tong.visitkorea.or.kr`)는
 * 실제 콘텐츠 ID 없이는 유효한 URL을 알 수 없어 대신 씁니다.
 */
export function mockImageUrl(seed: string, width = 640, height = 480): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${width}/${height}`;
}

/** 지역×타입 조합마다 만드는 건수. 6이면 카드 그리드(2×3) 한 페이지를 채웁니다. */
const ITEMS_PER_REGION_TYPE = 6;

/**
 * 만족도 `reasons` 문구 후보 (2026-09-22 다양성 개선). 예전엔 인덱스와 무관하게
 * 항상 같은 두 문장이었습니다 — index로 순환시켜 콘텐츠마다 다른 조합이 나오게 합니다.
 */
const POPULARITY_REASONS = [
  "최근 3개월 방문 수요가 상위 10%입니다.",
  "최근 한 달간 예약 문의가 꾸준히 늘고 있습니다.",
  "인근 지역 대비 재방문 의사가 높게 나타났습니다.",
  "SNS 언급량이 최근 급증한 곳입니다.",
];
const AGE_FIT_REASONS = [
  "선택한 연령대의 재방문율이 높습니다.",
  "가족 단위 방문객 만족도가 높습니다.",
  "동행 인원 규모에 맞는 편의시설을 갖췄습니다.",
  "선택한 연령대의 체류 시간이 평균보다 깁니다.",
];

interface GeneratedContent {
  summary: MockTourismContentSummary;
  seed: MockSeed;
  imageCount: number;
}

function buildCatalog(): GeneratedContent[] {
  const generated: GeneratedContent[] = [];
  let index = 0;

  for (const sigungu of SIGUNGU_LIST) {
    const center = SIGUNGU_CENTER[sigungu.code];

    CONTENT_TYPE_IDS.forEach((contentTypeId, typeIndex) => {
      const variants = SEEDS_BY_TYPE[contentTypeId];

      for (let n = 0; n < ITEMS_PER_REGION_TYPE; n++) {
        const seed = variants[n % variants.length];
        const contentId = `mock-${index + 1}`;

        // 같은 지역 안에서도 마커가 겹치지 않도록 타입·순번 조합으로 흩뿌립니다.
        const spreadX = (((index * 37 + typeIndex * 11) % 100) - 50) / 900;
        const spreadY = (((index * 53 + typeIndex * 7) % 100) - 50) / 900;

        // 타입마다 SEEDS가 정확히 ITEMS_PER_REGION_TYPE(6)개씩이라 n마다 항상
        // 서로 다른 seed가 걸립니다 — "n호점" 접미어(2026-09-22 이전 방식)는
        // 같은 템플릿이 반복될 때 구분하려던 것이라 지금은 붙일 필요가 없고,
        // 붙이면 축제·문화재처럼 원래 "지점"이 없는 콘텐츠에 "6호점"이 어색하게
        // 붙습니다.
        const title = `${sigungu.name} ${seed.title}`;

        const theme = CONTENT_TYPE_THEME[contentTypeId] ?? null;
        const categories = theme ? categoriesOfTheme(theme.code) : [];
        // 관광타입에 안 어울리는 카테고리(예: 축제인데 "역사관광")가 나오지
        // 않도록 후보를 좁히고, 그 안에서만 순번을 돌려 다양성을 줍니다.
        const candidateCodes = CONTENT_TYPE_CATEGORY_CODES[contentTypeId] ?? [
          ...categories.map((c) => c.code),
        ];
        const category =
          candidateCodes.length > 0
            ? (categories.find(
                (c) =>
                  c.code ===
                  candidateCodes[(n + typeIndex) % candidateCodes.length],
              ) ?? null)
            : null;

        const popularityReason =
          POPULARITY_REASONS[index % POPULARITY_REASONS.length];
        const ageFitReason =
          AGE_FIT_REASONS[(index + 1) % AGE_FIT_REASONS.length];

        const satisfaction: MockSatisfaction | null =
          index % 4 === 3
            ? null
            : {
                totalScore: 72 + (index % 25),
                popularityScore: {
                  score: 80,
                  weight: 0.3,
                  imputed: false,
                  reason: popularityReason,
                  source: "mock",
                },
                ageFitScore: {
                  score: 74,
                  weight: 0.3,
                  imputed: false,
                  reason: ageFitReason,
                  source: "mock",
                },
                stayFitScore: {
                  score: 60,
                  weight: 0.2,
                  imputed: true,
                  reason: null,
                  source: null,
                },
                comfortScore: {
                  score: 68,
                  weight: 0.2,
                  imputed: false,
                  reason: "단체 이동 동선이 짧습니다.",
                  source: "mock",
                },
                calculatedAt: "2026-09-06T09:00:00",
                // 위 popularityScore(80점)·ageFitScore(74점)가 가장 높아 그
                // 둘의 문구를 씁니다(실 API처럼 점수 내림차순 최대 2개).
                reasons: [popularityReason, ageFitReason],
              };

        const summary: MockTourismContentSummary = {
          contentId,
          contentTypeId,
          title,
          addr1: `충청남도 ${sigungu.name} 목데이터로 ${index + 1}`,
          // 5건 중 1건은 대표 이미지 없음 → `ImageWithFallback` 폴백 확인용.
          firstImage: index % 5 === 4 ? null : mockImageUrl(contentId),
          lDongSignguCd: sigungu.code,
          mapx: center.mapx + spreadX,
          mapy: center.mapy + spreadY,
          categoryName: CATEGORY_NAME[contentTypeId] ?? null,
          theme,
          category,
          recommendationScore: 60 + ((index * 7) % 40),
          satisfaction,
          satisfactionScore: satisfaction?.totalScore ?? null,
          // 카탈로그 생성 시점엔 "누가 보는지"를 모릅니다 — 실제 값은
          // `tourism-content-mock.ts`가 로그인 여부·위시 저장소를 보고
          // 요청마다 다시 계산해 덮어씁니다(비회원은 항상 false).
          isWished: false,
          // 백엔드 DEFAULT_PARTICIPANT_COUNT(api-spec.md 76행)와 같은 10명 기준.
          // varianceSeed로 순번만큼 소액 변주를 줘 콘텐츠마다 값이 다르게 보이도록 합니다.
          estimatedCost: defaultMockContentCost(contentTypeId, 10, n)
            .perPersonShare,
          cost: defaultMockContentCost(contentTypeId, 10, n),
        };

        generated.push({
          summary,
          seed,
          // 사진 개수 1~5장을 골고루 섞어 갤러리 분기(1/2/3장+)를 확인합니다.
          imageCount: 1 + (index % 5),
        });

        index++;
      }
    });
  }

  return generated;
}

const CATALOG = buildCatalog();

/** 17개 시군구 × 8개 관광타입 × {@link ITEMS_PER_REGION_TYPE}건. */
export const MOCK_CONTENTS: MockTourismContentSummary[] = CATALOG.map(
  (item) => item.summary,
);

const CATALOG_BY_ID = new Map(
  CATALOG.map((item) => [item.summary.contentId, item]),
);

export function findMockContent(
  contentId: string,
): MockTourismContentSummary | undefined {
  return CATALOG_BY_ID.get(contentId)?.summary;
}

export function getMockContentDetailParts(contentId: string) {
  const entry = CATALOG_BY_ID.get(contentId) ?? CATALOG[0];
  return {
    summary: entry.summary,
    seed: entry.seed,
    imageCount: entry.imageCount,
  };
}

/**
 * 일정 콘텐츠 카드 비용(`PlanContent.cost`) 목. 실 백엔드 AI 생성 시점의
 * `PlanCostPolicy.estimate()`에 해당합니다 — 관광타입 기본값만 쓰는
 * {@link defaultMockContentCost}(PUT 시 신규 콘텐츠용, 백엔드 `defaultEstimate()`에
 * 해당)와 달리, 콘텐츠 상세(SEED)의 실제 요금 정보를 흉내 냅니다. 숙박(`ROOM`)은
 * 2인 1실 근사로 객실 수를 구합니다. 콘텐츠를 못 찾으면 0원(무료) 취급.
 */
export function estimateMockContentCost(
  contentId: string,
  participantCount: number,
): MockContentCost {
  const seed = CATALOG_BY_ID.get(contentId)?.seed;
  const feePerUnit = seed?.feePerUnit ?? 0;
  const feeUnit: MockContentCost["unit"] = seed?.feeUnit ?? "PERSON";
  const quantity =
    feeUnit === "ROOM"
      ? Math.max(1, Math.ceil(participantCount / 2))
      : participantCount;
  const totalAmount = feePerUnit * quantity;
  return {
    unitAmount: feePerUnit,
    unit: feeUnit,
    quantity,
    totalAmount,
    perPersonShare: Math.trunc(totalAmount / Math.max(1, participantCount)),
    currency: "KRW",
    // mock의 SEED는 항상 요금을 "찾은" 걸로 취급합니다(0원도 포함) — 실 백엔드도
    // 무료 텍스트 매칭 성공을 actual=0으로 봐서 TOUR_API로 취급하는 것과 같은 전제.
    source: "TOUR_API",
  };
}

/**
 * `addr1`에서 시군구명을 찾습니다. 콘텐츠 자체는 이제 `lDongSignguCd`를 직접
 * 들고 있어 대부분은 그 코드로 `SIGUNGU_LIST`를 찾으면 되지만, 일정 제목
 * 자동생성처럼 콘텐츠 여러 건 중 하나의 주소 문자열만 가진 경우를 위해
 * 남겨둡니다 — `entities/tourism-content/lib/region-name.ts`와 같은 규칙을
 * 목 데이터 전용으로 여기 복제했습니다(shared는 entities를 import할 수 없어
 * FSD 단방향 규칙상 공유하지 못합니다).
 */
export function resolveMockSigunguName(addr1: string | null): string | null {
  if (!addr1) return null;
  return (
    SIGUNGU_LIST.filter((area) => addr1.includes(area.name)).sort(
      (a, b) => b.name.length - a.name.length,
    )[0]?.name ?? null
  );
}
