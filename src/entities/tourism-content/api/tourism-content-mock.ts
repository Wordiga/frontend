import type {
  SigunguArea,
  TourismContentDetailParams,
  TourismContentDetailResponse,
  TourismContentIntro,
  TourismContentListParams,
  TourismContentListResponse,
  TourismContentSummary,
} from "../model/types";

/**
 * 🔴 임시 목 데이터 — 관광공사 API 장애 대응 (docs/problem/tourism-api-down-mock-mode.md)
 *
 * 관광공사 API를 쓸 수 없는 동안 일정설계 화면을 계속 만들기 위한 대체 데이터입니다.
 * **이 파일은 실 API가 돌아오면 통째로 지웁니다** — 끄는 것만으로 되돌아가도록
 * `tourism-content-api.ts`가 `env.useMockTourismApi` 하나로 분기합니다.
 *
 * ── 되돌리는 법 ─────────────────────────────────────────────
 *   1. `.env`에서 `NEXT_PUBLIC_USE_MOCK_TOURISM_API` 줄을 지운다 (이걸로 끝)
 *   2. 완전히 걷어내려면: 이 파일 삭제 + `tourism-content-api.ts`의 분기 3곳 제거
 *      + `env.ts`의 `useMockTourismApi` 제거
 * ────────────────────────────────────────────────────────────
 *
 * 데이터를 만들 때 **실제 TourAPI 응답의 지저분한 부분을 일부러 흉내냈습니다** —
 * `<br>`로 이어진 여러 줄, `/`로 나열된 요금, `가능(최초 60분 무료)`처럼 붙어 오는
 * 주차 정보, `"0"`/`"1"` 여부 플래그, `<a href>` 앵커가 든 홈페이지. 목 데이터가
 * 너무 깔끔하면 실 API가 돌아왔을 때 화면이 깨지는 걸 못 잡습니다.
 */

/** 실제 목록 API 정도의 응답 지연 — 스켈레톤·로딩 상태를 확인하려고 둡니다. */
const MOCK_DELAY_MS = 250;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(value), MOCK_DELAY_MS),
  );
}

/** 충청남도 시군구 — 실제 `GET /api/v1/tourism/contents/sigungu` 응답과 같은 모양. */
const SIGUNGU_LIST: SigunguArea[] = [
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
  { code: "310", name: "금산군" },
  { code: "330", name: "부여군" },
  { code: "350", name: "서천군" },
  { code: "370", name: "청양군" },
  { code: "390", name: "홍성군" },
  { code: "410", name: "예산군" },
  { code: "430", name: "태안군" },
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
  "310": { mapx: 127.4881, mapy: 36.1089 },
  "330": { mapx: 126.9099, mapy: 36.2756 },
  "350": { mapx: 126.6919, mapy: 36.0803 },
  "370": { mapx: 126.8022, mapy: 36.459 },
  "390": { mapx: 126.6608, mapy: 36.6014 },
  "410": { mapx: 126.6509, mapy: 36.6809 },
  "430": { mapx: 126.2979, mapy: 36.7455 },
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

interface MockSeed {
  title: string;
  contentTypeId: string;
  sigunguCode: string;
  intro: TourismContentIntro;
  /** 없으면 홈페이지 줄이 나오지 않습니다. */
  homepage?: string;
  tel?: string;
  /** 갤러리 1장/2장/3장+ 분기를 확인하려고 콘텐츠마다 다르게 둡니다. */
  imageCount: number;
}

/**
 * 관광타입별로 하나씩은 있도록 짠 씨앗 데이터.
 *
 * 상세정보 규칙(`lib/intro-display.ts`)의 모든 갈래를 한 번씩 지나가도록 값을
 * 골랐습니다 — 연중무휴/정기휴무, 무료/유료/여러 요금, 주차 가능/불가, 여부 플래그,
 * 앵커 여러 개가 든 홈페이지.
 */
const SEEDS: MockSeed[] = [
  {
    title: "상화원",
    contentTypeId: "12",
    sigunguCode: "180",
    imageCount: 5,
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
    sigunguCode: "133",
    imageCount: 1,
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
    sigunguCode: "150",
    imageCount: 3,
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
    sigunguCode: "133",
    imageCount: 4,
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
    title: "안면도 짚트랙",
    contentTypeId: "28",
    sigunguCode: "430",
    imageCount: 2,
    // 일부·콘텐츠는 `tel`이 비고 `infoCenter`에만 번호가 있습니다 —
    // 연락처 줄의 폴백이 동작하는지 확인하려고 tel을 비워 둗니다.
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
    sigunguCode: "133",
    imageCount: 5,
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
  },
  {
    title: "예산 전통시장",
    contentTypeId: "38",
    sigunguCode: "410",
    imageCount: 2,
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
    title: "공주집",
    contentTypeId: "39",
    sigunguCode: "150",
    imageCount: 3,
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
  {
    title: "백제 문화유산 순례길",
    contentTypeId: "25",
    sigunguCode: "330",
    imageCount: 1,
    intro: {
      infoCenter: "041-830-2523",
    },
  },
];

/**
 * 목 갤러리에 쓸 이미지.
 *
 * **아무 호스트나 썰 수 없습니다** — `next/image`는 `next.config.ts`의
 * `remotePatterns`에 없는 호스트를 만나면 렌더 중에 예외를 던져서
 * `ImageWithFallback`의 `onError` 폴백까지 가기 전에 페이지가 죽습니다
 * (처음에 `mock.invalid`를 썼다가 실제로 당한 문제). 그래서 이미 허용된
 * 관광공사 이미지 호스트를 그대로 씁니다. 이미지 서버가 같이 막혀 있으면
 * 네트워크 오류로 떨어져 폴백 이미지가 나옵니다 — 그건 정상 동작입니다.
 */
const MOCK_IMAGE_URLS = [
  "https://tong.visitkorea.or.kr/cms/resource/35/4056635_image2_1.jpg",
  "https://tong.visitkorea.or.kr/cms/resource/92/2860492_image2_1.jpg",
  "https://tong.visitkorea.or.kr/cms/resource/23/2678623_image2_1.jpg",
  "https://tong.visitkorea.or.kr/cms/resource/44/2664544_image2_1.jpg",
  "https://tong.visitkorea.or.kr/cms/resource/57/2669657_image2_1.jpg",
];

/** 목록을 채울 만큼 씨앗을 늘립니다. 시군구를 돌려가며 붙여 지도에 흩어지게 합니다. */
const CONTENTS: TourismContentSummary[] = Array.from(
  { length: 54 },
  (_, index) => {
    const seed = SEEDS[index % SEEDS.length];
    const round = Math.floor(index / SEEDS.length);
    const sigunguCode =
      round === 0
        ? seed.sigunguCode
        : SIGUNGU_LIST[(index * 5 + round) % SIGUNGU_LIST.length].code;
    const center = SIGUNGU_CENTER[sigunguCode];

    // 같은 시군구 안에서도 마커가 겹치지 않도록 중심에서 조금씩 흩뿌립니다.
    const spreadX = (((index * 37) % 100) - 50) / 900;
    const spreadY = (((index * 53) % 100) - 50) / 900;

    return {
      contentId: `mock-${index + 1}`,
      contentTypeId: seed.contentTypeId,
      title: round === 0 ? seed.title : `${seed.title} ${round + 1}호점`,
      addr1: `충청남도 ${SIGUNGU_LIST.find((area) => area.code === sigunguCode)?.name ?? ""} 목데이터로 ${index + 1}`,
      // 사진이 없는 콘텐츠도 섮여 있어야 폴백 처리까지 확인할 수 있습니다.
      firstImage:
        index % 5 === 4
          ? null
          : MOCK_IMAGE_URLS[index % MOCK_IMAGE_URLS.length],
      // 실 응답에서 이 값이 항상 null로 오고 있어(checklist A-7) 같은 상황을
      // 재현합니다 — 화면은 addr1에서 시군구명을 찾아내야 합니다.
      lDongSignguCd: null,
      mapx: center.mapx + spreadX,
      mapy: center.mapy + spreadY,
      categoryName: CATEGORY_NAME[seed.contentTypeId] ?? null,
      recommendationScore: 95 - (index % 30),
      // 실 API는 비로그인 회원에게 null을 줍니다. 목에서는 적합도 UI를 볼 수 있도록
      // 채우되, 일부는 null로 두어 "만족도 없음" 경로도 확인합니다.
      satisfaction:
        index % 4 === 3
          ? null
          : {
              totalScore: 72 + (index % 25),
              popularityScore: {
                score: 80,
                weight: 0.3,
                imputed: false,
                reason: "최근 3개월 방문 수요가 상위 10%입니다.",
                source: "mock",
              },
              ageFitScore: {
                score: 74,
                weight: 0.3,
                imputed: false,
                reason: "선택한 연령대의 재방문율이 높습니다.",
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
            },
      isWished: index % 7 === 0,
    };
  },
);

function seedIndexOf(contentId: string): number {
  const index = Number(contentId.replace("mock-", "")) - 1;
  return Number.isNaN(index) ? 0 : index;
}

function seedOf(contentId: string): MockSeed {
  return SEEDS[seedIndexOf(contentId) % SEEDS.length];
}

export function getMockSigunguList(): Promise<SigunguArea[]> {
  return delay(SIGUNGU_LIST);
}

export function getMockTourismContentList(
  params: TourismContentListParams = {},
): Promise<TourismContentListResponse> {
  const { contentTypeId, lDongSignguCd, keyword, page = 0, size = 20 } = params;

  let items = CONTENTS;

  if (contentTypeId) {
    items = items.filter((item) => item.contentTypeId === contentTypeId);
  }

  // 실 응답의 `lDongSignguCd`가 null이라 주소 문자열로 거릅니다 —
  // 실 API에서는 백엔드가 코드로 필터링합니다.
  if (lDongSignguCd) {
    const name = SIGUNGU_LIST.find((area) => area.code === lDongSignguCd)?.name;
    if (name) items = items.filter((item) => item.addr1?.includes(name));
  }

  if (keyword) {
    items = items.filter((item) => item.title.includes(keyword));
  }

  // `type`(POPULAR/SEASONAL)은 정렬 기준만 다르게 흉내 냅니다.
  const sorted =
    params.type === "SEASONAL"
      ? [...items].reverse()
      : [...items].sort(
          (a, b) => b.recommendationScore - a.recommendationScore,
        );

  const start = page * size;

  return delay({
    items: sorted.slice(start, start + size),
    page,
    size,
    hasNext: start + size < sorted.length,
  });
}

export function getMockTourismContentDetail(
  contentId: string,
  // 실 API는 visitDate·ageGroups로 만족도를 다시 계산하지만, 목은 고정값을 돌려줍니다.
  _params: TourismContentDetailParams = {},
): Promise<TourismContentDetailResponse> {
  const summary =
    CONTENTS.find((item) => item.contentId === contentId) ?? CONTENTS[0];
  const seed = seedOf(summary.contentId);
  const seedIndex = seedIndexOf(summary.contentId);

  return delay({
    common: {
      contentId: summary.contentId,
      contentTypeId: summary.contentTypeId,
      title: summary.title,
      tel: seed.tel ?? null,
      homepage: seed.homepage ?? null,
      firstImage: summary.firstImage,
      addr1: summary.addr1,
      addr2: null,
      mapx: summary.mapx,
      mapy: summary.mapy,
      overview: `${summary.title}은(는) 목 데이터로 만든 설명입니다. 관광공사 API 장애 동안 화면을 확인하기 위한 임시 문구이며, 실제 API가 복구되면 원래 개요로 대체됩니다. 문단이 충분히 길어야 모달 스크롤과 상단 헤더·하단 CTA 고정 동작을 확인할 수 있어 일부러 길게 두었습니다.`,
      lDongSignguCd: summary.lDongSignguCd,
    },
    details: [],
    images: Array.from({ length: seed.imageCount }, (_, index) => ({
      imageUrl: MOCK_IMAGE_URLS[(seedIndex + index) % MOCK_IMAGE_URLS.length],
      imageName: `${summary.title} 사진 ${index + 1}`,
    })),
    intro: seed.intro,
    satisfaction: summary.satisfaction,
  });
}
