import type { CommonDetail, TourismContentIntro } from "../model/types";

/**
 * 관광타입별로 장소 상세에 무엇을 어떤 순서로, 어떤 모양으로 보여줄지의 규칙.
 *
 * - **어떤 필드를 쓸지**: docs/tourism-content-display-fields.md
 * - **어떤 순서로 묶을지**: 기획의 타입별 모달 세부구성(2026-09-06)
 * - **각 줄을 어떻게 그릴지**: 기획의 라벨 접힘/펼침 정책(2026-09-06)
 *
 * 규칙은 전부 이 파일에 있습니다. 컴포넌트는 여기서 만든 줄을 그리기만 합니다.
 *
 * **값이 없는 줄은 만들지 않습니다** — 한 줄에 묶인 필드가 전부 비어 있으면 그 줄
 * 자체가 나오지 않아 빈 자리가 생기지 않습니다.
 */

/** 펼쳤을 때 나오는 한 줄. */
export interface DetailRowLine {
  text: string;
  /** 휴게시간·입장마감처럼 흐리게(zinc-500) 그릴 줄. */
  muted?: boolean;
}

export interface DetailRowLink {
  label: string;
  href: string;
}

/** 상세정보 한 줄. */
export interface DetailRow {
  /** React key. */
  id: string;
  /** 요약 줄의 일반 굵기 앞부분 (예: "1인당 요금", "주차 가능,"). */
  prefix?: string;
  /** 요약 줄에서 굵게 강조할 부분 (예: "7,000원", "최초 60분 무료"). */
  emphasis?: string;
  /** 강조 뒤에 붙는 일반 텍스트 (예: " · 연중무휴"). */
  suffix?: string;
  /** 펼쳤을 때 나오는 줄들. 하나라도 있으면 chevron이 붙습니다. */
  details?: DetailRowLine[];
  /** URL 줄. 있으면 텍스트 대신 링크들을 나열합니다. */
  links?: DetailRowLink[];
  /** 휴무일처럼 `emphasis`를 빨강(red-600)으로 그릴지. */
  danger?: boolean;
  /** 복사 버튼을 붙일지. */
  copyable?: boolean;
}

/** `common`에서 가져오는 필드. `intro` 필드와 한 표에서 함께 순서를 잡습니다. */
type CommonField = "addr1" | "homepage" | "tel";

type RowField = keyof TourismContentIntro | CommonField;

const COMMON_FIELDS = new Set<string>(["addr1", "homepage", "tel"]);

/**
 * 줄의 종류. 종류마다 값을 읽어 그리는 방식이 다릅니다.
 *
 * - `hours` 운영/영업 시간 — 첫 줄이 요약, 나머지는 펼침. 연중무휴면 옆에 붙임
 * - `restDate` 휴무일 — "휴무일 {restDate}", 값만 빨강. 연중무휴면 줄 자체를 만들지 않음
 * - `fee` 예상 비용 — "1인당 요금" + 금액(굵게), 나머지 요금은 펼침
 * - `parking` 주차 — 가능/불가 + 최초 요금(굵게), 추가 요금은 펼침
 * - `links` URL — 접힘 없이 나열
 * - `plain` 그 외 — 값들을 이어 붙인 한 줄
 */
type RowKind = "hours" | "restDate" | "fee" | "parking" | "links" | "plain";

interface RowSpec {
  id: string;
  kind?: RowKind;
  /** 요약에 쓸 필드들. */
  fields: RowField[];
  /** 펼쳤을 때 줄로 덧붙일 필드들 (이용 가능 시기·할인 정보 등). */
  detailFields?: RowField[];
  /** 요약에서 필드 사이 구분자. 기본 ", ". */
  separator?: string;
  /** 값을 `yyyy.MM.dd`로 바꿀지. */
  formatDate?: boolean;
  /**
   * 필드별로 값 앞에 붙일 말.
   *
   * 응답이 맥락 없이 값만 주는 필드가 있습니다 — 체크인이 `"15:00"`처럼 옵니다.
   */
  fieldLabels?: Partial<Record<RowField, string>>;
  copyable?: boolean;
  /**
   * 값이 있는 **첫 필드 하나만** 쓰고 나머지는 무시합니다.
   * 같은 정보가 여러 필드에 중복해 오는 경우에 씁니다(연락처).
   */
  firstOnly?: boolean;
}

/* ------------------------------------------------------------------ *
 * 여러 타입이 공유하는 줄
 * ------------------------------------------------------------------ */

const ADDRESS_ROW: RowSpec = { id: "addr", fields: ["addr1"], copyable: true };

const HOMEPAGE_ROW: RowSpec = {
  id: "homepage",
  kind: "links",
  fields: ["homepage"],
};

/**
 * 연락처.
 *
 * 기획 배치의 "문의 및 안내 정보" 자리이고, **전화번호는 `common.tel`을 씁니다**
 * (결정 2026-09-06). `tel`이 비어 있고 `infoCenter`에만 번호가 있는 콘텐츠가
 * 있어 폴백으로 둘째 필드를 두고, 둘 다 있을 때 같은 번호가 두 번 나오지 않도록
 * `firstOnly`로 한 개만 보여줍니다.
 */
const CONTACT_ROW: RowSpec = {
  id: "contact",
  fields: ["tel", "infoCenter"],
  firstOnly: true,
  copyable: true,
};

const PARKING_ROW: RowSpec = {
  id: "parking",
  kind: "parking",
  fields: ["parking", "parkingFee"],
};

const REST_DATE_ROW: RowSpec = {
  id: "restDate",
  kind: "restDate",
  fields: ["restDate"],
};

/**
 * "기타 정보" — 하나의 라벨로 분류하기 애매한 항목을 접힘 없이 나열합니다.
 *
 * 같은 필드가 `"1"`로 오면 `FLAG_LABELS`가 완성된 말을 주지만, 서술형으로
 * `"가능"`만 오는 콘텐츠도 있어 그때는 `fieldLabels`로 말을 붙입니다.
 */
const ETC_ROW: RowSpec = {
  id: "etc",
  fields: ["checkCreditCard", "restroom"],
  fieldLabels: { checkCreditCard: "신용카드", restroom: "화장실" },
};

/** 관광지/체험 탭의 기본 배치 — 자기 배치가 없는 타입(행사·여행코스)이 씁니다. */
const DEFAULT_ROW_SPECS: RowSpec[] = [
  { id: "hours", kind: "hours", fields: ["useTime", "restDate"] },
  REST_DATE_ROW,
  { id: "program", fields: ["experienceGuide", "saleItem"] },
  {
    id: "fee",
    kind: "fee",
    fields: ["useFee"],
    detailFields: ["discountInfo"],
  },
  PARKING_ROW,
  ADDRESS_ROW,
  HOMEPAGE_ROW,
  CONTACT_ROW,
  ETC_ROW,
];

/**
 * 관광타입 → 줄 구성. 배열 순서가 화면 순서입니다.
 *
 * `hours` 줄의 두 번째 필드는 항상 `restDate`입니다 — 연중무휴일 때 운영시간 옆에
 * 붙여야 해서 같이 읽습니다(별도 휴무일 줄은 그때 만들어지지 않습니다).
 *
 * 기획 배치에 있어도 그 관광타입 응답에 아예 없는 필드가 있습니다
 * (관광지의 이용요금·주차요금, 음식점·숙소의 이용요금 등). 그런 줄은 값이 없어
 * 자동으로 빠집니다 — 표에는 배치를 남겨 두어 백엔드가 필드를 주면 바로 켜집니다.
 */
const ROW_SPECS_BY_CONTENT_TYPE: Record<string, RowSpec[]> = {
  // 관광지
  "12": [
    { id: "heritage", fields: ["heritage1", "heritage2", "heritage3"] },
    {
      id: "hours",
      kind: "hours",
      fields: ["useTime", "restDate"],
      detailFields: ["useSeason"],
    },
    REST_DATE_ROW,
    { id: "experience", fields: ["experienceGuide"] },
    {
      id: "fee",
      kind: "fee",
      fields: ["useFee"],
      detailFields: ["discountInfo"],
    },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    CONTACT_ROW,
    ETC_ROW,
  ],
  // 문화시설
  "14": [
    { id: "hours", kind: "hours", fields: ["useTime", "restDate"] },
    REST_DATE_ROW,
    { id: "experience", fields: ["experienceGuide"] },
    {
      id: "fee",
      kind: "fee",
      fields: ["useFee"],
      detailFields: ["discountInfo"],
    },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    CONTACT_ROW,
    ETC_ROW,
  ],
  // 행사·공연·축제
  //
  // ⚠️ 기획 배치에 행사 전용 항목이 없어 기본 배치를 쓰되, **행사 기간과 장소는
  // 앞에 남겼습니다** — 빼면 축제 모달에서 언제·어디서 하는지가 사라집니다.
  "15": [
    {
      id: "period",
      fields: ["eventStartDate", "eventEndDate"],
      separator: " ~ ",
      formatDate: true,
    },
    { id: "place", fields: ["eventPlace"] },
    ...DEFAULT_ROW_SPECS,
  ],
  // 레포츠
  "28": [
    {
      id: "hours",
      kind: "hours",
      fields: ["useTime", "restDate"],
      detailFields: ["openPeriod"],
    },
    REST_DATE_ROW,
    {
      id: "fee",
      kind: "fee",
      fields: ["useFee"],
      detailFields: ["discountInfo"],
    },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    CONTACT_ROW,
    ETC_ROW,
  ],
  // 숙박 — 운영시간 대신 체크인·체크아웃을 보여줍니다.
  "32": [
    {
      id: "hours",
      kind: "hours",
      fields: ["checkInTime", "checkOutTime"],
      separator: " · ",
      fieldLabels: { checkInTime: "체크인", checkOutTime: "체크아웃" },
    },
    {
      id: "room",
      fields: ["roomCount", "roomType"],
      separator: " · ",
      fieldLabels: { roomCount: "객실 수" },
    },
    { id: "fee", kind: "fee", fields: ["useFee"] },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    CONTACT_ROW,
    {
      id: "service",
      fields: ["checkCooking", "pickup"],
      fieldLabels: { checkCooking: "객실 내 취사", pickup: "픽업 서비스" },
    },
    {
      id: "facility",
      fields: [
        "barbecue",
        "beverage",
        "campfire",
        "karaoke",
        "publicBath",
        "seminar",
        "sports",
        "subFacility",
      ],
    },
  ],
  // 쇼핑
  "38": [
    {
      id: "hours",
      kind: "hours",
      fields: ["openTime", "restDate"],
      detailFields: ["fairDay"],
    },
    REST_DATE_ROW,
    { id: "item", fields: ["saleItem"] },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    CONTACT_ROW,
    ETC_ROW,
  ],
  // 음식점
  "39": [
    { id: "hours", kind: "hours", fields: ["openTime", "restDate"] },
    REST_DATE_ROW,
    { id: "menu", fields: ["firstMenu"] },
    {
      id: "fee",
      kind: "fee",
      fields: ["useFee"],
      detailFields: ["discountInfo"],
    },
    { id: "seat", fields: ["seat"] },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    CONTACT_ROW,
    {
      id: "etc",
      fields: ["checkCreditCard", "packing", "restroom", "smoking"],
      fieldLabels: {
        checkCreditCard: "신용카드",
        packing: "포장",
        restroom: "화장실",
      },
    },
  ],
};

/**
 * 여부를 "1"/"0"으로 주는 필드와, "1"일 때 화면에 보여줄 말.
 *
 * TourAPI는 이런 필드를 설명문이 아니라 플래그로 내려줍니다. 그대로 찍으면
 * 화면에 `0, 0, 0`처럼 나옵니다(실제로 관찰된 증상).
 *
 * 같은 필드가 서술형 텍스트로 오는 콘텐츠도 있어 "0"/"1"일 때만 이 표를 쓰고,
 * 그 외의 값은 받은 그대로 보여줍니다.
 */
const FLAG_LABELS: Partial<Record<RowField, string>> = {
  heritage1: "세계문화유산",
  heritage2: "세계자연유산",
  heritage3: "세계기록유산",
  checkCreditCard: "신용카드 사용 가능",
  checkCooking: "객실 내 취사 가능",
  packing: "포장 가능",
  restroom: "화장실 구비",
  barbecue: "바비큐장",
  beverage: "식음료장",
  campfire: "캠프파이어 가능",
  karaoke: "노래방",
  publicBath: "공용 샤워실",
  seminar: "세미나실",
  sports: "스포츠시설",
};

/** 연중무휴로 볼 `restDate` 표현. 이때는 휴무일 줄 대신 운영시간 옆에 붙습니다. */
const YEAR_ROUND_PATTERN = /연중\s*(무휴|개방|상시)|^없음$|^무휴$/;

/** 펼침 줄 중 흐리게 그릴 것 — 휴게시간·마감 안내. */
const MUTED_LINE_PATTERN =
  /휴게|브레이크|break|라스트\s*오더|last\s*order|입장\s*마감|주문\s*마감/i;

/** 금액 표현. "무료"도 금액으로 봅니다. */
const AMOUNT_PATTERN = /무료|[\d][\d,]*\s*원/;

const PARKING_UNAVAILABLE_PATTERN = /불가|없음|없습니다|불가능/;

/**
 * TourAPI 텍스트에는 `<br>`과 HTML 태그, `&nbsp;` 같은 엔티티가 섞여 옵니다.
 * 태그를 걷어내고 줄 단위로 끊습니다.
 */
function toLines(raw: string): string[] {
  return raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** TourAPI는 값이 없을 때 빈 문자열이나 공백을 주기도 해서 함께 걸러냅니다. */
function isPresent(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isYearRound(restDate: string | null | undefined): boolean {
  return isPresent(restDate) && YEAR_ROUND_PATTERN.test(restDate.trim());
}

function toDetailLine(text: string): DetailRowLine {
  return MUTED_LINE_PATTERN.test(text) ? { text, muted: true } : { text };
}

/**
 * TourAPI 날짜는 `20261001`처럼 구분자 없는 8자리로 옵니다
 * (api-spec은 LocalDate로 적혀 있지만 실응답은 문자열). `2026.10.01`로 바꾸고,
 * 형식이 다르면 원문 그대로 둡니다.
 */
export function formatCompactDate(value: string) {
  const match = value.trim().match(/^(\d{4})(\d{2})(\d{2})$/);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : value;
}

/** 필드 하나를 화면에 보일 문자열로 바꿉니다. 보여줄 게 없으면 `null`. */
function toDisplayValue(field: RowField, raw: string): string | null {
  const value = raw.trim();

  if (value === "0") return null;
  if (value === "1") return FLAG_LABELS[field] ?? null;

  return value;
}

function readField(
  field: RowField,
  intro: TourismContentIntro | null,
  common: CommonDetail,
): string | null | undefined {
  if (COMMON_FIELDS.has(field)) return common[field as CommonField];
  return intro?.[field as keyof TourismContentIntro];
}

/** 스펙의 `detailFields`를 펼침 줄로 바꿉니다. */
function buildExtraDetails(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRowLine[] {
  return (spec.detailFields ?? []).flatMap((field) => {
    const raw = read(field);
    if (!isPresent(raw)) return [];

    const value = toDisplayValue(field, raw);
    if (value === null) return [];

    return toLines(value).map(toDetailLine);
  });
}

/* ------------------------------------------------------------------ *
 * 줄 종류별 조립
 * ------------------------------------------------------------------ */

/**
 * 운영/영업 시간.
 *
 * 첫 줄이 요약이고 나머지 줄(휴게시간·입장마감·휴관 공지 등)은 펼쳤을 때 나옵니다.
 * `restDate`가 연중무휴면 요약 옆에 붙습니다 — 이때 휴무일 줄은 만들어지지 않습니다.
 */
function buildHoursRow(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRow | null {
  // 숙박처럼 여러 필드를 나란히 쓰는 경우가 있어 요약은 필드들을 이어 만듭니다.
  // (`fields`의 마지막이 `restDate`면 요약이 아니라 "연중무휴" 판단에만 씁니다)
  const summaryFields = spec.fields.filter((field) => field !== "restDate");

  const summaryParts: string[] = [];
  let details: DetailRowLine[] = [];

  summaryFields.forEach((field, index) => {
    const raw = read(field);
    if (!isPresent(raw)) return;

    const lines = toLines(raw);
    if (lines.length === 0) return;

    const label = spec.fieldLabels?.[field];
    summaryParts.push(label ? `${label} ${lines[0]}` : lines[0]);

    // 둘째 줄부터는 펼침 내용입니다. 첫 필드에서만 가져옵니다 —
    // 여러 필드가 각자 여러 줄을 갖는 경우는 아직 없습니다.
    if (index === 0) details = lines.slice(1).map(toDetailLine);
  });

  if (summaryParts.length === 0) return null;

  const restDate = spec.fields.includes("restDate") ? read("restDate") : null;

  return {
    id: spec.id,
    prefix: summaryParts.join(spec.separator ?? " · "),
    suffix: isYearRound(restDate) ? " · 연중무휴" : undefined,
    details: [...details, ...buildExtraDetails(spec, read)],
  };
}

/**
 * 휴무일.
 *
 * 정기 휴무일이 있을 때만 나옵니다. "휴무일 {restDate}" 형식으로 고정하고,
 * "휴무일" 라벨은 zinc-800, 실제 값(`restDate`)만 빨강(red-600)으로 그립니다.
 * 연중무휴는 운영시간 줄이 대신 보여주므로 여기서는 줄을 만들지 않습니다.
 */
function buildRestDateRow(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRow | null {
  const raw = read("restDate");
  if (!isPresent(raw) || isYearRound(raw)) return null;

  const lines = toLines(raw);
  if (lines.length === 0) return null;

  const [summary, ...rest] = lines;

  return {
    id: spec.id,
    prefix: "휴무일",
    emphasis: summary,
    danger: true,
    details: rest.map(toDetailLine),
  };
}

/**
 * 예상 비용.
 *
 * 성인 기준 금액을 굵게 보여주고, 나머지 요금(군인·단체 등)은 펼쳤을 때 나옵니다.
 * 한 줄에 `/`로 여러 요금이 들어오는 경우가 많아 그것도 갈라 놓습니다.
 */
function buildFeeRow(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRow | null {
  const raw = read(spec.fields[0]);
  if (!isPresent(raw)) return null;

  const lines = toLines(raw);
  if (lines.length === 0) return null;

  const [firstLine, ...restLines] = lines;
  const [firstSegment, ...restSegments] = firstLine
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (!firstSegment) return null;

  return {
    id: spec.id,
    prefix: "1인당 요금",
    // 금액을 못 찾으면 첫 항목을 통째로 굵게 둡니다 (예: "홈페이지 참조").
    emphasis: firstSegment.match(AMOUNT_PATTERN)?.[0].trim() ?? firstSegment,
    details: [
      ...restSegments.map(toDetailLine),
      ...restLines.map(toDetailLine),
      ...buildExtraDetails(spec, read),
    ],
  };
}

/**
 * 주차.
 *
 * 가능 여부와 최초 요금을 요약에 두고, 추가 요금·대형버스 안내 등은 펼침으로 뺍니다.
 */
function buildParkingRow(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRow | null {
  const [availabilityField, feeField] = spec.fields;
  const raw = read(availabilityField);
  if (!isPresent(raw)) return null;

  const lines = toLines(raw);
  if (lines.length === 0) return null;

  const [firstLine, ...restLines] = lines;

  if (PARKING_UNAVAILABLE_PATTERN.test(firstLine)) {
    return {
      id: spec.id,
      prefix: "주차 불가",
      details: restLines.map(toDetailLine),
    };
  }

  // "가능(최초 60분 무료)"처럼 가능 여부와 요금이 한 문자열에 붙어 오는 경우가
  // 많아, 앞의 "가능"과 감싼 괄호를 걷어낸 나머지를 요금 문구로 씁니다.
  const inlineFee = firstLine
    .replace(/^\s*(주차\s*)?가능\s*/, "")
    .replace(/^[([]\s*/, "")
    .replace(/\s*[)\]]\s*$/, "")
    .trim();

  const feeRaw = feeField ? read(feeField) : null;
  const feeLines = isPresent(feeRaw) ? toLines(feeRaw) : [];

  // 요금 문구가 빈 문자열일 수 있어(`"가능"`만 오면 걷어낸 나머지가 없음)
  // `??`가 아니라 `||`로 걸러냅니다. 없으면 쉼표 없이 "주차 가능"만 남깁니다.
  const fee = feeLines[0] || inlineFee || undefined;

  return {
    id: spec.id,
    prefix: fee ? "주차 가능," : "주차 가능",
    emphasis: fee,
    details: [
      ...feeLines.slice(1).map(toDetailLine),
      ...restLines.map(toDetailLine),
    ],
  };
}

/**
 * URL.
 *
 * 공식 웹사이트는 주소 전체로, 그 외는 한글 타이틀로 보여줍니다 — TourAPI가
 * `<a href="...">인스타그램</a>` 형태로 내려주므로 앵커 텍스트를 그대로 씁니다.
 * 접힘 없이 전부 나열합니다.
 */
function buildLinksRow(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRow | null {
  const raw = read(spec.fields[0]);
  if (!isPresent(raw)) return null;

  const anchors = [
    ...raw.matchAll(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
  ];

  const links: DetailRowLink[] = anchors.length
    ? anchors.map((match) => {
        const href = match[1].trim();
        const label = match[2].replace(/<[^>]+>/g, "").trim();
        return { href, label: label || href };
      })
    : (raw.match(/https?:\/\/\S+/g) ?? []).map((url) => ({
        href: url,
        label: url,
      }));

  if (links.length === 0) {
    // URL을 못 찾으면 링크 없이 텍스트로만 보여줍니다.
    const text = toLines(raw)[0];
    return text ? { id: spec.id, prefix: text } : null;
  }

  return { id: spec.id, links };
}

/** 그 외 — 값들을 이어 붙인 한 줄. 접힘 없이 그대로 나열합니다. */
function buildPlainRow(
  spec: RowSpec,
  read: (field: RowField) => string | null | undefined,
): DetailRow | null {
  const values = spec.fields.flatMap((field) => {
    const raw = read(field);
    if (!isPresent(raw)) return [];

    const value = toDisplayValue(field, raw);
    if (value === null) return [];

    const text = toLines(value).join(" ");
    const formatted = spec.formatDate ? formatCompactDate(text) : text;

    // "1"에서 나온 값은 이미 `FLAG_LABELS`의 완성된 말이라 여기서 또 말을
    // 붙이면 "객실 내 취사 객실 내 취사 가능"처럼 중복됩니다.
    const fieldLabel =
      raw.trim() === "1" ? undefined : spec.fieldLabels?.[field];

    return [fieldLabel ? `${fieldLabel} ${formatted}` : formatted];
  });

  if (values.length === 0) return null;

  return {
    id: spec.id,
    prefix: spec.firstOnly ? values[0] : values.join(spec.separator ?? ", "),
    copyable: spec.copyable,
  };
}

/**
 * 관광타입에 맞는 상세정보 줄들을 순서대로 만듭니다.
 *
 * `intro`(관광타입별 소개정보)와 `common`(주소·홈페이지)을 한 표에서 함께
 * 배치하므로, 주소·홈페이지가 타입마다 다른 위치에 올 수 있습니다.
 */
export function buildDetailRows(
  contentTypeId: string,
  intro: TourismContentIntro | null,
  common: CommonDetail,
): DetailRow[] {
  const specs = ROW_SPECS_BY_CONTENT_TYPE[contentTypeId] ?? DEFAULT_ROW_SPECS;
  const read = (field: RowField) => readField(field, intro, common);

  return specs.flatMap((spec) => {
    const row = (() => {
      switch (spec.kind) {
        case "hours":
          return buildHoursRow(spec, read);
        case "restDate":
          return buildRestDateRow(spec, read);
        case "fee":
          return buildFeeRow(spec, read);
        case "parking":
          return buildParkingRow(spec, read);
        case "links":
          return buildLinksRow(spec, read);
        default:
          return buildPlainRow(spec, read);
      }
    })();

    if (!row) return [];

    // 빈 details 배열은 chevron을 띄우는 조건과 헷갈리니 아예 지웁니다.
    return [
      row.details && row.details.length > 0
        ? row
        : { ...row, details: undefined },
    ];
  });
}
