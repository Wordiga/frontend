import type { CommonDetail, TourismContentIntro } from "../model/types";

/**
 * 관광타입별로 장소 상세에 무엇을 어떤 순서로 보여줄지의 규칙.
 *
 * - **어떤 필드를 쓸지**의 근거: docs/tourism-content-display-fields.md
 * - **어떤 순서로 어떻게 묶을지**의 근거: 기획이 준 타입별 모달 세부구성(2026-09-06)
 *
 * 규칙은 전부 아래 `ROW_SPECS_BY_CONTENT_TYPE` 표 하나에 있습니다. 순서·문구·묶음이
 * 바뀌면 이 표만 고치면 되고 컴포넌트는 건드릴 필요가 없습니다.
 *
 * **값이 없는 줄은 만들지 않습니다** — 한 줄에 묶인 필드가 전부 비어 있으면 그 줄
 * 자체가 나오지 않아 빈 자리가 생기지 않습니다.
 */

/** 상세정보 한 줄. */
export interface IntroDisplayRow {
  /** React key. */
  id: string;
  /** 본문. */
  value: string;
  /** 복사 버튼을 붙일지. */
  copyable?: boolean;
  /** 링크로 걸 주소. */
  href?: string;
  /** 길면 한 줄로 접어두고 chevron으로 펼칠지. */
  collapsible?: boolean;
}

/** `common`에서 가져오는 필드. `intro` 필드와 한 표에서 함께 순서를 잡습니다. */
type CommonField = "addr1" | "homepage" | "tel";

type RowField = keyof TourismContentIntro | CommonField;

const COMMON_FIELDS = new Set<string>(["addr1", "homepage", "tel"]);

interface RowSpec {
  id: string;
  /** 합칠 필드들. 값이 있는 것만 남겨 구분자로 잇습니다. */
  fields: RowField[];
  /** 필드 사이 구분자. 기본 ", ". */
  separator?: string;
  /** 값을 `yyyy.MM.dd`로 바꿀지 (행사 기간처럼 날짜만 오는 줄). */
  formatDate?: boolean;
  /**
   * 필드별로 값 앞에 붙일 말.
   *
   * 응답이 맥락 없이 값만 주는 필드가 있습니다 — 주차가 "가능",
   * 체크인이 "15:00"처럼 옵니다. 그대로 찍으면 무슨 값인지 알 수 없어
   * 여기서 말을 붙입니다.
   */
  fieldLabels?: Partial<Record<RowField, string>>;
  copyable?: boolean;
  /** 값에서 URL을 뽑아 링크로 걸지 (홈페이지 줄). */
  linkify?: boolean;
  collapsible?: boolean;
}

/** 여러 타입에서 같은 모양으로 쓰는 줄들 — 표를 짧게 유지하려고 뽑아 둡니다. */
const ADDRESS_ROW: RowSpec = { id: "addr", fields: ["addr1"], copyable: true };

const HOMEPAGE_ROW: RowSpec = {
  id: "homepage",
  fields: ["homepage"],
  linkify: true,
};

const INFO_CENTER_ROW: RowSpec = {
  id: "infoCenter",
  fields: ["infoCenter"],
  copyable: true,
};

const PARKING_ROW: RowSpec = {
  id: "parking",
  fields: ["parking", "parkingFee"],
  fieldLabels: { parking: "주차" },
  collapsible: true,
};

/**
 * "기타 종합 정보" — 신용카드·화장실 등 여부 항목을 한 줄로 묶습니다.
 *
 * 같은 필드가 `"1"`로 오면 `FLAG_LABELS`가 완성된 말을 주지만, 서술형으로
 * `"가능"`만 오는 콘텐츠도 있습니다 — 그때 무슨 가능인지 알 수 없어
 * `fieldLabels`로 말을 붙입니다("신용카드 가능").
 */
const ETC_ROW: RowSpec = {
  id: "etc",
  fields: ["checkCreditCard", "restroom"],
  fieldLabels: { checkCreditCard: "신용카드", restroom: "화장실" },
};

/**
 * 관광지/체험 탭의 기본 배치.
 *
 * 자기 배치가 따로 정해지지 않은 타입(행사·여행코스)과, 표에 없는 타입이 씁니다.
 */
const DEFAULT_ROW_SPECS: RowSpec[] = [
  { id: "time", fields: ["useTime"], collapsible: true },
  { id: "restDate", fields: ["restDate"] },
  { id: "program", fields: ["experienceGuide", "saleItem"], collapsible: true },
  { id: "fee", fields: ["useFee", "discountInfo"], collapsible: true },
  PARKING_ROW,
  ADDRESS_ROW,
  HOMEPAGE_ROW,
  INFO_CENTER_ROW,
  ETC_ROW,
];

/**
 * 관광타입 → 줄 구성. 배열 순서가 화면 순서입니다.
 *
 * 기획 배치에 있어도 그 관광타입의 응답에 아예 없는 필드가 있습니다
 * (예: 관광지의 이용요금·주차요금, 음식점·숙소의 이용요금). 그런 줄은 값이 없어
 * 자동으로 빠집니다 — 표에는 배치 그대로 남겨 두어, 나중에 백엔드가 필드를 주면
 * 별도 작업 없이 켜지도록 했습니다.
 */
const ROW_SPECS_BY_CONTENT_TYPE: Record<string, RowSpec[]> = {
  // 관광지
  "12": [
    { id: "heritage", fields: ["heritage1", "heritage2", "heritage3"] },
    { id: "time", fields: ["useTime", "useSeason"], collapsible: true },
    { id: "restDate", fields: ["restDate"] },
    { id: "experience", fields: ["experienceGuide"], collapsible: true },
    { id: "fee", fields: ["useFee", "discountInfo"], collapsible: true },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    INFO_CENTER_ROW,
    ETC_ROW,
  ],
  // 문화시설
  "14": [
    { id: "time", fields: ["useTime"], collapsible: true },
    { id: "restDate", fields: ["restDate"] },
    { id: "experience", fields: ["experienceGuide"], collapsible: true },
    { id: "fee", fields: ["useFee", "discountInfo"], collapsible: true },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    INFO_CENTER_ROW,
    ETC_ROW,
  ],
  // 행사·공연·축제
  //
  // ⚠️ 기획 배치에 행사 전용 항목이 없어 기본 배치를 쓰되, **행사 기간과 장소는
  // 앞에 남겼습니다** — 빼면 축제 모달에서 언제·어디서 하는지가 사라집니다.
  // 빼기로 정해지면 아래 두 줄만 지우면 됩니다 (checklist B-14).
  "15": [
    {
      id: "period",
      fields: ["eventStartDate", "eventEndDate"],
      separator: " ~ ",
      formatDate: true,
    },
    { id: "place", fields: ["eventPlace"], collapsible: true },
    ...DEFAULT_ROW_SPECS,
  ],
  // 레포츠
  "28": [
    { id: "time", fields: ["useTime", "openPeriod"], collapsible: true },
    { id: "restDate", fields: ["restDate"] },
    { id: "fee", fields: ["useFee", "discountInfo"], collapsible: true },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    INFO_CENTER_ROW,
    ETC_ROW,
  ],
  // 숙박
  "32": [
    {
      id: "checkin",
      fields: ["checkInTime", "checkOutTime"],
      separator: "   ",
      fieldLabels: { checkInTime: "체크인", checkOutTime: "체크아웃" },
    },
    {
      id: "room",
      fields: ["roomCount", "roomType"],
      separator: "   ",
      fieldLabels: { roomCount: "객실 수" },
      collapsible: true,
    },
    { id: "fee", fields: ["useFee"], collapsible: true },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    INFO_CENTER_ROW,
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
      collapsible: true,
    },
  ],
  // 쇼핑
  "38": [
    { id: "time", fields: ["fairDay", "openTime"], collapsible: true },
    { id: "restDate", fields: ["restDate"] },
    { id: "item", fields: ["saleItem"], collapsible: true },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    INFO_CENTER_ROW,
    ETC_ROW,
  ],
  // 음식점
  "39": [
    { id: "time", fields: ["openTime"], collapsible: true },
    { id: "restDate", fields: ["restDate"] },
    { id: "menu", fields: ["firstMenu"], collapsible: true },
    { id: "fee", fields: ["useFee"], collapsible: true },
    { id: "seat", fields: ["seat"] },
    PARKING_ROW,
    ADDRESS_ROW,
    HOMEPAGE_ROW,
    INFO_CENTER_ROW,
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
 * 같은 필드가 서술형 텍스트로 오는 콘텐츠도 있어(예: "주차 가능, 최초 60분 무료")
 * "0"/"1"일 때만 이 표를 쓰고, 그 외의 값은 받은 그대로 보여줍니다.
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

/**
 * TourAPI 날짜는 `20261001`처럼 구분자 없는 8자리로 옵니다
 * (api-spec은 LocalDate로 적혀 있지만 실응답은 문자열). 그대로 보여주면
 * 읽힐 수가 없어 `2026.10.01`로 바꿉니다. 형식이 다르면 원문 그대로 둡니다.
 */
function formatCompactDate(value: string) {
  const match = value.trim().match(/^(\d{4})(\d{2})(\d{2})$/);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : value;
}

/** TourAPI는 값이 없을 때 빈 문자열이나 공백을 주기도 해서 함께 걸러냅니다. */
function isPresent(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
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
  if (COMMON_FIELDS.has(field)) {
    return common[field as CommonField];
  }

  return intro?.[field as keyof TourismContentIntro];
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
): IntroDisplayRow[] {
  const specs = ROW_SPECS_BY_CONTENT_TYPE[contentTypeId] ?? DEFAULT_ROW_SPECS;

  return specs.flatMap((spec) => {
    const values = spec.fields.flatMap((field) => {
      const raw = readField(field, intro, common);
      if (!isPresent(raw)) return [];

      const value = toDisplayValue(field, raw);
      if (value === null) return [];

      const formatted = spec.formatDate ? formatCompactDate(value) : value;

      // "1"에서 나온 값은 이미 `FLAG_LABELS`의 완성된 말이라 여기서 또 말을
      // 붙이면 "객실 내 취사 객실 내 취사 가능"처럼 중복됩니다.
      const fieldLabel =
        raw.trim() === "1" ? undefined : spec.fieldLabels?.[field];

      return [fieldLabel ? `${fieldLabel} ${formatted}` : formatted];
    });

    if (values.length === 0) return [];

    const value = values.join(spec.separator ?? ", ");

    return [
      {
        id: spec.id,
        value,
        copyable: spec.copyable,
        collapsible: spec.collapsible,
        // 홈페이지는 "천안 문화관광 https://..." 처럼 설명과 URL이 한 문자열에
        // 섞여 오는 경우가 있어 URL만 뽑아 링크로 겁니다. 못 찾으면 링크 없이 둡니다.
        href: spec.linkify
          ? (value.match(/https?:\/\/\S+/)?.[0] ?? undefined)
          : undefined,
      },
    ];
  });
}
