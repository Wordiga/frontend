import type { CommonDetail, TourismContentIntro } from "../model/types";

/**
 * 관광타입별로 상세정보에 무엇을 보여줄지의 규칙.
 *
 * 어떤 타입에서 어떤 `intro` 필드를 쓸지는 **결정 문서가 기준**입니다
 * → docs/tourism-content-display-fields.md
 * 필드를 늘리거나 줄일 때는 그 문서를 먼저 고치고 이 표를 맞추세요.
 *
 * 한 줄이 여러 필드를 콤마로 합치는 경우가 있어(예: "신용카드 사용 가능, 화장실 구비")
 * 규칙을 "필드 목록 → 한 줄"로 표현합니다.
 */

/** 상세정보 한 줄. */
export interface IntroDisplayRow {
  /** React key. */
  id: string;
  /** 굵게 표시할 앞머리 (예: "주차 가능,"). 없으면 전부 본문입니다. */
  label?: string;
  /** 본문. */
  value: string;
  /** 복사 버튼을 붙일지. */
  copyable?: boolean;
  /** 링크로 걸 주소. */
  href?: string;
  /**
   * 길면 접어둘지. 목업에서 chevron이 붙는 줄입니다.
   * 세부 규칙은 기획 확인 예정이라, 지금은 표에 표시된 줄만 접습니다.
   */
  collapsible?: boolean;
}

/**
 * TourAPI 날짜는 `20261001`처럼 구분자 없는 8자리로 옵니다
 * (api-spec은 LocalDate로 적혀 있지만 실응답은 문자열). 그대로 보여주면
 * 읽힐 수가 없어 `2026.10.01`로 바꿉니다. 형식이 다르면 원문 그대로 둡니다.
 */
function formatCompactDate(value: string) {
  const match = value.trim().match(/^(\d{4})(\d{2})(\d{2})$/);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : value;
}

interface RowSpec {
  id: string;
  /** 합칠 `intro` 필드들. 값이 있는 것만 남겨 구분자로 잇습니다. */
  fields: (keyof TourismContentIntro)[];
  /** 필드 사이 구분자. 기본 ", ". */
  separator?: string;
  /** 앞에 굵게 붙일 고정 문구 (예: "체크인"). */
  label?: string;
  collapsible?: boolean;
  /** 값을 `yyyy.MM.dd`로 바꿀지 (행사 기간 같은 날짜 줄). */
  formatDate?: boolean;
  /**
   * 필드별로 값 앞에 붙일 말.
   *
   * 응답이 맥락 없이 값만 주는 필드가 있습니다 — 주차가 `"가능"`,
   * 체크인이 `"15:00"`처럼 옵니다. 그대로 찍으면 무슨 값인지 알 수 없어
   * 여기서 말을 붙입니다. 문구 확정안을 받으면 이 표만 고치면 됩니다.
   */
  fieldLabels?: Partial<Record<keyof TourismContentIntro, string>>;
}

/**
 * 관광타입 → 줄 구성. 배열 순서가 화면 순서입니다.
 *
 * 여기 없는 타입(여행코스 `25` 등)은 `intro`에서 뽑을 줄이 없어 공통 줄
 * (주소·홈페이지·전화)만 나옵니다 — 결정 문서에서 노출하지 않기로 한 타입입니다.
 */
const ROW_SPECS_BY_CONTENT_TYPE: Record<string, RowSpec[]> = {
  // 관광지
  "12": [
    {
      id: "time",
      fields: ["useTime", "restDate"],
      separator: " · ",
      collapsible: true,
    },
    { id: "season", fields: ["useSeason"], collapsible: true },
    { id: "experience", fields: ["experienceGuide"], collapsible: true },
    {
      id: "parking",
      fields: ["parking"],
      fieldLabels: { parking: "주차" },
      collapsible: true,
    },
    { id: "facility", fields: ["checkCreditCard"] },
    { id: "heritage", fields: ["heritage1", "heritage2", "heritage3"] },
  ],
  // 문화시설
  "14": [
    {
      id: "time",
      fields: ["useTime", "restDate"],
      separator: " · ",
      collapsible: true,
    },
    { id: "fee", fields: ["useFee"], collapsible: true },
    { id: "discount", fields: ["discountInfo"], collapsible: true },
    {
      id: "parking",
      fields: ["parking", "parkingFee"],
      fieldLabels: { parking: "주차" },
      collapsible: true,
    },
    { id: "facility", fields: ["checkCreditCard"] },
  ],
  // 행사·공연·축제
  "15": [
    {
      id: "period",
      fields: ["eventStartDate", "eventEndDate"],
      separator: " ~ ",
      formatDate: true,
    },
    { id: "place", fields: ["eventPlace"], collapsible: true },
  ],
  // 레포츠
  "28": [
    {
      id: "time",
      fields: ["useTime", "restDate"],
      separator: " · ",
      collapsible: true,
    },
    { id: "period", fields: ["openPeriod"], collapsible: true },
    { id: "fee", fields: ["useFee"], collapsible: true },
    {
      id: "parking",
      fields: ["parking", "parkingFee"],
      fieldLabels: { parking: "주차" },
      collapsible: true,
    },
    { id: "facility", fields: ["checkCreditCard"] },
  ],
  // 숙박
  "32": [
    {
      id: "checkin",
      fields: ["checkInTime", "checkOutTime"],
      separator: "   ",
      fieldLabels: {
        checkInTime: "체크인",
        checkOutTime: "체크아웃",
      },
    },
    {
      id: "room",
      fields: ["roomCount", "roomType"],
      separator: "   ",
      fieldLabels: { roomCount: "객실 수" },
      collapsible: true,
    },
    {
      id: "accom",
      fields: ["accomCount"],
      fieldLabels: { accomCount: "수용 인원" },
    },
    {
      id: "parking",
      fields: ["parking"],
      fieldLabels: { parking: "주차" },
      collapsible: true,
    },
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
    { id: "reservation", fields: ["reservationUrl"] },
  ],
  // 쇼핑
  "38": [
    {
      id: "time",
      fields: ["openTime", "restDate"],
      separator: " · ",
      collapsible: true,
    },
    { id: "fair", fields: ["fairDay"] },
    { id: "item", fields: ["saleItem"], collapsible: true },
    {
      id: "parking",
      fields: ["parking"],
      fieldLabels: { parking: "주차" },
      collapsible: true,
    },
    { id: "facility", fields: ["checkCreditCard", "restroom"] },
  ],
  // 음식점
  "39": [
    {
      id: "time",
      fields: ["openTime", "restDate"],
      separator: " · ",
      collapsible: true,
    },
    { id: "menu", fields: ["firstMenu"], collapsible: true },
    { id: "seat", fields: ["seat"] },
    {
      id: "parking",
      fields: ["parking"],
      fieldLabels: { parking: "주차" },
      collapsible: true,
    },
    { id: "facility", fields: ["checkCreditCard", "packing", "smoking"] },
  ],
};

/**
 * 여부를 `"1"`/`"0"`으로 주는 필드와, `"1"`일 때 화면에 보여줄 말.
 *
 * TourAPI는 이런 필드를 설명문이 아니라 플래그로 내려줍니다. 그대로 찍으면
 * 화면에 `0, 0, 0`처럼 나옵니다(실제로 관찰된 증상).
 *
 * 같은 필드가 서술형 텍스트로 오는 콘텐츠도 있어(예: "주차 가능, 최초 60분 무료")
 * `"0"`/`"1"`일 때만 이 표를 쓰고, 그 외의 값은 받은 그대로 보여줍니다.
 */
const FLAG_LABELS: Partial<Record<keyof TourismContentIntro, string>> = {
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
 * 필드 하나를 화면에 보일 문자열로 바꿉니다. 보여줄 게 없으면 `null`.
 */
function toDisplayValue(
  field: keyof TourismContentIntro,
  raw: string,
): string | null {
  const value = raw.trim();

  if (value === "0") return null;
  if (value === "1") return FLAG_LABELS[field] ?? null;

  return value;
}

/** TourAPI는 값이 없을 때 빈 문자열이나 공백을 주기도 해서 함께 걸러냅니다. */
function isPresent(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** 관광타입에 맞는 `intro` 줄들을 만듭니다. 값이 하나도 없는 줄은 나오지 않습니다. */
export function buildIntroRows(
  contentTypeId: string,
  intro: TourismContentIntro | null,
): IntroDisplayRow[] {
  if (!intro) return [];

  const specs = ROW_SPECS_BY_CONTENT_TYPE[contentTypeId] ?? [];

  return specs.flatMap((spec) => {
    const values = spec.fields.flatMap((field) => {
      const raw = intro[field];
      if (!isPresent(raw)) return [];

      const value = toDisplayValue(field, raw);
      if (value === null) return [];

      const formatted = spec.formatDate ? formatCompactDate(value) : value;

      // `"1"`에서 나온 값은 이미 `FLAG_LABELS`의 완성된 말이라
      // 여기서 또 말을 붙이면 "객실 내 취사 객실 내 취사 가능"처럼 중복됩니다.
      const isFlagValue = raw.trim() === "1";
      const fieldLabel = isFlagValue ? undefined : spec.fieldLabels?.[field];

      return [fieldLabel ? `${fieldLabel} ${formatted}` : formatted];
    });

    if (values.length === 0) return [];

    return [
      {
        id: spec.id,
        label: spec.label,
        value: values.join(spec.separator ?? ", "),
        collapsible: spec.collapsible,
      },
    ];
  });
}

/**
 * 관광타입과 무관하게 항상 같은 줄들 (주소·홈페이지·전화).
 *
 * 홈페이지는 "천안 문화관광 https://..." 처럼 설명과 URL이 한 문자열에 섞여
 * 오는 경우가 있어 URL만 뽑아 링크로 겁니다 — 못 찾으면 링크 없이 텍스트로 둡니다.
 */
export function buildCommonRows(common: CommonDetail): IntroDisplayRow[] {
  const rows: IntroDisplayRow[] = [];

  if (isPresent(common.addr1)) {
    rows.push({ id: "addr", value: common.addr1, copyable: true });
  }

  if (isPresent(common.homepage)) {
    rows.push({
      id: "homepage",
      value: common.homepage,
      href: common.homepage.match(/https?:\/\/\S+/)?.[0],
    });
  }

  if (isPresent(common.tel)) {
    rows.push({ id: "tel", value: common.tel, copyable: true });
  }

  return rows;
}
