/**
 * [임시] 이 테스트 페이지 전용 목 데이터.
 *
 * 실제 백엔드를 쓰지 않는 이유:
 * 공공데이터포털 TourAPI 일일 한도가 1000건인데, 프론트 목록 요청 1건이
 * 업스트림 12건(areaTarExpDsList 1 + areaTarSjrnDsList 1 + areaBasedList2 10)을 부릅니다.
 * 페이지를 반복해서 넘겨보면 하루치가 금방 소진되어, 지도/페이지네이션 동작 확인에는
 * 백엔드를 아예 끊고 여기서 데이터를 만들어 쓸 수 있게 남겨둡니다.
 * (기본값은 실제 API입니다 — 전환 방법은 `map-offset-api.ts` 상단 참고)
 *
 * 특징:
 * - 시드 기반이라 **매번 같은 데이터**가 나옵니다. (페이지별 마커를 재현 가능)
 * - 좌표는 시군구별 중심 근처에 흩뿌리므로 지도 이동/시야 조정이 실제처럼 동작합니다.
 * - `firstImage`는 전부 null이라 외부 이미지 요청도 나가지 않습니다. (카드 폴백 이미지 표시)
 * - 네트워크 지연을 흉내 내서 로딩 상태도 확인할 수 있습니다.
 */
import type {
  TourismContentListResponse,
  TourismContentSummary,
} from "@/entities/tourism-content/model/types";

import type { MapOffsetListParams, Sigungu } from "./map-offset-api";
import {
  MAP_OFFSET_CATEGORIES,
  RECOMMENDED_MIN_SCORE,
} from "./map-offset-category";

/** 응답 지연(ms). 페이지 이동 중 로딩 상태를 확인하려고 둡니다. */
const MOCK_LATENCY_MS = 250;

/**
 * 충청남도 시군구 + 대략적인 중심 좌표.
 * 코드/이름은 백엔드 `ChungnamSigungu.java`와 동일하고, 좌표는 시청·군청 부근 근사값입니다.
 * (지도 동작 확인용이라 정밀도는 중요하지 않습니다)
 */
const SIGUNGU_FIXTURES = [
  { code: "110", name: "천안시 동남구", lat: 36.782, lng: 127.19 },
  { code: "120", name: "천안시 서북구", lat: 36.849, lng: 127.117 },
  { code: "150", name: "공주시", lat: 36.447, lng: 127.119 },
  { code: "180", name: "보령시", lat: 36.333, lng: 126.613 },
  { code: "200", name: "아산시", lat: 36.79, lng: 127.002 },
  { code: "210", name: "서산시", lat: 36.785, lng: 126.45 },
  { code: "230", name: "논산시", lat: 36.187, lng: 127.099 },
  { code: "250", name: "계룡시", lat: 36.274, lng: 127.249 },
  { code: "270", name: "당진시", lat: 36.89, lng: 126.646 },
  { code: "310", name: "금산군", lat: 36.109, lng: 127.488 },
  { code: "330", name: "부여군", lat: 36.276, lng: 126.91 },
  { code: "340", name: "서천군", lat: 36.08, lng: 126.691 },
  { code: "350", name: "청양군", lat: 36.459, lng: 126.802 },
  { code: "360", name: "홍성군", lat: 36.601, lng: 126.661 },
  { code: "370", name: "예산군", lat: 36.683, lng: 126.845 },
  { code: "380", name: "태안군", lat: 36.745, lng: 126.298 },
] as const;

/**
 * 빈 목록 UI를 확인하려고 일부러 콘텐츠를 만들지 않는 시군구.
 * (백엔드 로컬 DB에도 데이터가 없는 시군구가 있어 실제로 마주치는 상황입니다)
 */
const EMPTY_SIGUNGU_CODES = new Set(["250"]);

const CONTENT_TYPES = [
  {
    id: "12",
    name: "관광지",
    suffixes: ["전망대", "해수욕장", "저수지", "둘레길", "벽화마을"],
  },
  {
    id: "14",
    name: "문화시설",
    suffixes: ["박물관", "미술관", "문화원", "기념관"],
  },
  {
    id: "15",
    name: "축제공연행사",
    suffixes: ["문화제", "머드축제", "불꽃축제", "야행"],
  },
  {
    id: "28",
    name: "레포츠",
    suffixes: ["캠핑장", "패러글라이딩", "카약체험", "승마장"],
  },
  {
    id: "32",
    name: "숙박",
    suffixes: ["리조트", "한옥스테이", "호텔", "펜션"],
  },
  {
    id: "38",
    name: "쇼핑",
    suffixes: ["전통시장", "수산물시장", "특산품매장"],
  },
  {
    id: "39",
    name: "음식점",
    suffixes: [
      "칼국수",
      "게장백반",
      "한우마을",
      "붕어찜",
      "로스터리 카페",
      "베이커리 카페",
      "바다뷰 카페",
    ],
  },
] as const;

/** 시드 기반 난수. 같은 시드면 항상 같은 순서가 나옵니다. */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function createContentsFor(sigungu: (typeof SIGUNGU_FIXTURES)[number]) {
  if (EMPTY_SIGUNGU_CODES.has(sigungu.code)) return [];

  // 시군구 코드를 시드로 삼아 개수·좌표·이름을 고정합니다.
  const random = createRandom(Number(sigungu.code) * 7919);
  const total = 34 + Math.floor(random() * 26); // 34~59개

  return Array.from({ length: total }, (_, index): TourismContentSummary => {
    const type = CONTENT_TYPES[Math.floor(random() * CONTENT_TYPES.length)];
    const suffix = type.suffixes[Math.floor(random() * type.suffixes.length)];

    return {
      contentId: `mock-${sigungu.code}-${index}`,
      contentTypeId: type.id,
      title: `${sigungu.name.replace(/시$|군$/, "")} ${suffix} ${index + 1}`,
      addr1: `충청남도 ${sigungu.name}`,
      firstImage: null,
      lDongSignguCd: sigungu.code,
      // 중심에서 ±0.06도(약 ±6km) 안에 흩뿌립니다.
      mapx: sigungu.lng + (random() - 0.5) * 0.12,
      mapy: sigungu.lat + (random() - 0.5) * 0.12,
      categoryName: type.name,
      recommendationScore: Math.round(random() * 1000) / 10,
      isWished: false,
    };
  });
}

/**
 * 전체 목 콘텐츠. 모듈 로드 시 한 번만 만들어 재사용합니다.
 *
 * **추천 점수 내림차순으로 정렬해둡니다.** 실제 백엔드도 점수순으로 주지만,
 * 여기서는 의도가 하나 더 있습니다 — 지역 필터가 "충남 전체"일 때 한 페이지 안에
 * 서로 다른 시군구가 섞여 들어오게 만들어서, 한 페이지의 마커가
 * 충남 전역에 흩어지고 **지도가 크게 축소되는 상황**을 재현합니다.
 * (시군구 순서대로 뭉쳐 있으면 이 상황이 안 나옵니다)
 */
const ALL_CONTENTS: TourismContentSummary[] = SIGUNGU_FIXTURES.flatMap(
  createContentsFor,
).sort((a, b) => b.recommendationScore - a.recommendationScore);

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(value), MOCK_LATENCY_MS),
  );
}

export function fetchMockSigunguList(): Promise<Sigungu[]> {
  return delay(SIGUNGU_FIXTURES.map(({ code, name }) => ({ code, name })));
}

function matchesCategory(
  content: TourismContentSummary,
  categoryId: MapOffsetListParams["category"],
) {
  if (!categoryId) return true;

  // 추천은 관광타입이 아니라 점수 기준입니다.
  if (categoryId === "RECOMMENDED") {
    return content.recommendationScore >= RECOMMENDED_MIN_SCORE;
  }

  const category = MAP_OFFSET_CATEGORIES.find((item) => item.id === categoryId);
  return category
    ? category.contentTypeIds.includes(content.contentTypeId)
    : true;
}

export function fetchMockTourismContentList(
  params: MapOffsetListParams = {},
): Promise<TourismContentListResponse> {
  const { lDongSignguCd, category, page = 0, size = 20 } = params;

  const filtered = ALL_CONTENTS.filter(
    (content) =>
      (!lDongSignguCd || content.lDongSignguCd === lDongSignguCd) &&
      matchesCategory(content, category),
  );

  const start = page * size;
  const items = filtered.slice(start, start + size);

  return delay({
    items,
    page,
    size,
    hasNext: start + size < filtered.length,
  });
}
