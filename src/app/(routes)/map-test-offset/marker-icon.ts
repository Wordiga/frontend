/**
 * [임시] 관광타입(`contentTypeId`) → 마커 아이콘.
 *
 * 마커는 React가 아니라 DOM으로 직접 그리기 때문에(`kakao-map.tsx`의
 * `createMarkerElement` 주석 참고) `lucide-react` 컴포넌트를 그대로 쓸 수 없습니다.
 * 그래서 같은 아이콘의 **도형 데이터만** 여기에 옮겨 담고 `createElementNS`로 만듭니다.
 * (lucide v1.24.0, ISC 라이선스. 아이콘 이름은 각 항목의 주석에 적어뒀습니다)
 *
 * 색은 `stroke="currentColor"`라서 마커 핀의 텍스트 색을 그대로 따라갑니다.
 * 호버 강조로 핀 색이 뒤집히면 아이콘 색도 같이 뒤집힙니다.
 */

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

interface IconShape {
  tag: "path" | "circle";
  attributes: Record<string, string>;
}

/**
 * 관광타입 ID별 아이콘. 키는 백엔드 `contentTypeId`입니다.
 * (라벨은 `entities/tourism-content/model/types.ts`의 `CONTENT_TYPE_LABEL` 참고)
 */
const MARKER_ICONS: Record<string, readonly IconShape[]> = {
  // 12 관광지 — lucide `mountain`
  "12": [{ tag: "path", attributes: { d: "m8 3 4 8 5-5 5 15H2L8 3z" } }],

  // 14 문화시설 — lucide `landmark`
  "14": [
    { tag: "path", attributes: { d: "M10 18v-7" } },
    {
      tag: "path",
      attributes: {
        d: "M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z",
      },
    },
    { tag: "path", attributes: { d: "M14 18v-7" } },
    { tag: "path", attributes: { d: "M18 18v-7" } },
    { tag: "path", attributes: { d: "M3 22h18" } },
    { tag: "path", attributes: { d: "M6 18v-7" } },
  ],

  // 15 축제공연행사 — lucide `ticket`
  // (`party-popper`가 뜻은 더 가깝지만 선이 9개라 16px에서 뭉개집니다)
  "15": [
    {
      tag: "path",
      attributes: {
        d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z",
      },
    },
    { tag: "path", attributes: { d: "M13 5v2" } },
    { tag: "path", attributes: { d: "M13 17v2" } },
    { tag: "path", attributes: { d: "M13 11v2" } },
  ],

  // 25 여행코스 — lucide `route`
  // 목 데이터에는 없는 타입이지만, 실제 API는 내려줄 수 있어 미리 채워둡니다.
  "25": [
    { tag: "circle", attributes: { cx: "6", cy: "19", r: "3" } },
    {
      tag: "path",
      attributes: { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" },
    },
    { tag: "circle", attributes: { cx: "18", cy: "5", r: "3" } },
  ],

  // 28 레포츠 — lucide `bike`
  "28": [
    { tag: "circle", attributes: { cx: "18.5", cy: "17.5", r: "3.5" } },
    { tag: "circle", attributes: { cx: "5.5", cy: "17.5", r: "3.5" } },
    { tag: "circle", attributes: { cx: "15", cy: "5", r: "1" } },
    { tag: "path", attributes: { d: "M12 17.5V14l-3-3 4-3 2 3h2" } },
  ],

  // 32 숙박 — lucide `bed-double`
  "32": [
    {
      tag: "path",
      attributes: { d: "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" },
    },
    {
      tag: "path",
      attributes: { d: "M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" },
    },
    { tag: "path", attributes: { d: "M12 4v6" } },
    { tag: "path", attributes: { d: "M2 18h20" } },
  ],

  // 38 쇼핑 — lucide `shopping-bag`
  "38": [
    { tag: "path", attributes: { d: "M16 10a4 4 0 0 1-8 0" } },
    { tag: "path", attributes: { d: "M3.103 6.034h17.794" } },
    {
      tag: "path",
      attributes: {
        d: "M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z",
      },
    },
  ],

  // 39 음식점 — lucide `utensils`
  "39": [
    {
      tag: "path",
      attributes: { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" },
    },
    { tag: "path", attributes: { d: "M7 2v20" } },
    {
      tag: "path",
      attributes: { d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" },
    },
  ],
};

/** 모르는 관광타입일 때 — lucide `map-pin`. */
const FALLBACK_ICON: readonly IconShape[] = [
  {
    tag: "path",
    attributes: {
      d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
    },
  },
  { tag: "circle", attributes: { cx: "12", cy: "10", r: "3" } },
];

/** lucide가 `<svg>`에 기본으로 붙이는 속성. viewBox가 24라 좌표를 그대로 쓸 수 있습니다. */
const SVG_ATTRIBUTES: Record<string, string> = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  // 16px로 줄여 그리면 lucide 기본값(2)은 다소 얇아 보여 조금 올렸습니다.
  "stroke-width": "2.25",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  // 이름표에 관광지명이 이미 있으므로 아이콘은 읽어줄 필요가 없습니다.
  "aria-hidden": "true",
  class: "size-4",
};

/** 관광타입에 맞는 마커 아이콘 엘리먼트를 만듭니다. */
export function createMarkerIconElement(contentTypeId: string) {
  const shapes = MARKER_ICONS[contentTypeId] ?? FALLBACK_ICON;

  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  for (const [name, value] of Object.entries(SVG_ATTRIBUTES)) {
    svg.setAttribute(name, value);
  }

  for (const shape of shapes) {
    const element = document.createElementNS(SVG_NAMESPACE, shape.tag);
    for (const [name, value] of Object.entries(shape.attributes)) {
      element.setAttribute(name, value);
    }
    svg.append(element);
  }

  return svg;
}
