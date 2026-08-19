"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Script from "next/script";

import Calendar_1 from "@/shared/assets/icons/calendar_1.svg?react";
import { env } from "@/shared/config/env";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

import {
  buildKakaoMapSdkUrl,
  getKakaoMapsSdk,
  type KakaoCustomOverlay,
  type KakaoMap as KakaoMapInstance,
  type KakaoMapsSdk,
} from "./kakao-map-sdk";
import { type MapSearchArea, toSearchArea } from "./map-area";
import { createMarkerIconElement } from "./marker-icon";

export interface MapMarker {
  id: string;
  title: string;
  /** 관광타입 ID. 마커 아이콘을 고르는 데 씁니다. (`marker-icon.ts`) */
  contentTypeId: string;
  /** 위도 (`mapy`) */
  lat: number;
  /** 경도 (`mapx`) */
  lng: number;
}

interface Props {
  markers: MapMarker[];
  /** 강조할 마커. 좌측 카드 호버와 지도 마커 호버가 같은 값을 공유합니다. */
  hoveredId?: string | null;
  /** 마커에 마우스가 올라가거나(id) 벗어날 때(null) 호출됩니다. */
  onMarkerHover?: (id: string | null) => void;
  /** "이 지역에서 검색" 클릭. 현재 지도 중심과 반경을 넘깁니다. */
  onSearchArea?: (area: MapSearchArea) => void;
  className?: string;
}

/** 마커가 하나도 없을 때 보여줄 기본 시야: 충청남도 전체. */
const DEFAULT_CENTER = { lat: 36.55, lng: 126.85 };
const DEFAULT_LEVEL = 11;
/** 마커가 지도 가장자리에 붙지 않도록 주는 여백(px). */
const BOUNDS_PADDING = 48;
/**
 * 마커가 한 점에 몰려 있을 때(또는 1개일 때) 최소로 확보할 위경도 범위.
 * 안 두면 setBounds가 최대 배율까지 파고듭니다. 0.01도 ≈ 1.1km.
 */
const MIN_SPAN_DEG = 0.01;
/** 현재 줌으로 담을 수 있다고 볼 여유 비율. 1.0이면 딱 맞아서 가장자리에 붙습니다. */
const SAFE_FIT_RATIO = 0.85;
/** 마커 범위가 현재 화면의 이 비율보다 작으면 "너무 멀리서 보고 있다"고 판단해 줌인합니다. */
const ZOOM_IN_RATIO = 0.25;
/** 중심이 이 비율(화면 크기 대비)보다 적게 움직였으면 무시합니다. */
const RECENTER_DEADZONE_RATIO = 0.04;
/**
 * 중심 이동량이 화면 크기의 이 비율을 넘으면 panTo 대신 jump로 날려보냅니다.
 * 카카오 문서상 panTo는 "이동할 거리가 지도 화면의 크기보다 클 경우" 애니메이션을 포기합니다.
 */
const LONG_MOVE_RATIO = 0.8;
/** 줌이 바뀌는 재조정을 애니메이션할 시간(ms). 그 사이 목적지 타일이 도착합니다. */
const FLIGHT_MS = 500;
/**
 * 비행이 끝난 뒤 지도 상태가 안정될 때까지 두는 여유(ms).
 * 비행 중에 `setBounds`로 목표 레벨을 계산하면 엉뚱한 값이 나옵니다.
 */
const FLIGHT_SETTLE_MS = 80;

/** 마커 오버레이의 기본 z-index. 강조된 마커만 위로 올립니다. */
const MARKER_Z_INDEX = 1;
const MARKER_HIGHLIGHT_Z_INDEX = 10;

const MARKER_ROOT_CLASS = "relative size-7 cursor-pointer";
const MARKER_PIN_CLASS =
  "flex size-7 items-center justify-center rounded-full border-2 shadow-md transition-all duration-150 ease-out will-change-transform";
// 평소에는 흰 배경 + 어두운 아이콘. 아이콘 모양이 가장 잘 읽히는 조합입니다.
const MARKER_PIN_IDLE_CLASS = "border-zinc-900 bg-white text-zinc-900";
// 강조하면 색을 뒤집고 살짝 키웁니다. 아이콘은 currentColor라 같이 뒤집힙니다.
const MARKER_PIN_HIGHLIGHT_CLASS =
  "scale-125 border-white bg-zinc-900 text-white";
const MARKER_LABEL_CLASS =
  "text-body-small-bold absolute top-full left-1/2 mt-1.5 max-w-35 -translate-x-1/2 truncate rounded-md border px-1.5 py-0.5 shadow-sm transition-colors duration-150";
const MARKER_LABEL_IDLE_CLASS = "border-border bg-white text-zinc-900";
const MARKER_LABEL_HIGHLIGHT_CLASS = "border-zinc-900 bg-zinc-900 text-white";

interface MarkerHandle {
  overlay: KakaoCustomOverlay;
  pin: HTMLElement;
  label: HTMLElement;
}

/**
 * 마커 하나를 DOM으로 만듭니다. (관광타입 아이콘이 든 핀 + 이름표)
 *
 * 카카오의 기본 `Marker` 대신 `CustomOverlay`를 쓰는 이유는 **호버 강조** 때문입니다.
 * 기본 Marker의 모양을 바꾸려면 이미지(`MarkerImage`)를 갈아끼워야 해서
 * 강조 상태마다 별도 이미지가 필요하고, 색도 디자인 토큰이 아닌 이미지에 박힙니다.
 * DOM이면 토큰 기반 클래스만 바꿔 끼우면 되고, 마커 위 마우스 이벤트도
 * 카카오 이벤트 API 없이 그대로 받을 수 있습니다. (`clickable: true` 필요)
 *
 * 앵커는 x/y 모두 0.5 — 핀의 정중앙이 좌표에 놓입니다.
 * 이름표는 `absolute`라 루트의 크기(=핀 크기)에 영향을 주지 않으므로,
 * 이름표 길이가 달라져도 핀 위치가 흔들리지 않습니다.
 */
function createMarkerElement(
  marker: MapMarker,
  onHover: (id: string | null) => void,
) {
  const root = document.createElement("div");
  root.className = MARKER_ROOT_CLASS;

  const pin = document.createElement("span");
  pin.append(createMarkerIconElement(marker.contentTypeId));

  const label = document.createElement("div");
  // 백엔드에서 온 문자열이라 textContent로만 넣습니다.
  label.textContent = marker.title;

  root.append(pin, label);

  // 이름표는 루트의 자식이라, 이름표 위로 마우스가 올라가도 mouseleave가 튀지 않습니다.
  root.addEventListener("mouseenter", () => onHover(marker.id));
  root.addEventListener("mouseleave", () => onHover(null));

  return { root, pin, label };
}

function setMarkerHighlight(handle: MarkerHandle, isHighlighted: boolean) {
  handle.pin.className = cn(
    MARKER_PIN_CLASS,
    isHighlighted ? MARKER_PIN_HIGHLIGHT_CLASS : MARKER_PIN_IDLE_CLASS,
  );
  handle.label.className = cn(
    MARKER_LABEL_CLASS,
    isHighlighted ? MARKER_LABEL_HIGHLIGHT_CLASS : MARKER_LABEL_IDLE_CLASS,
  );
  // 겹쳐 있는 마커들 사이에서 강조된 것이 가려지지 않도록 위로 올립니다.
  handle.overlay.setZIndex(
    isHighlighted ? MARKER_HIGHLIGHT_Z_INDEX : MARKER_Z_INDEX,
  );
}

/**
 * 마커가 전부 보이도록 시야를 어떻게 옮길지 정합니다.
 *
 * 카카오맵의 이동 API는 각자 한계가 뚜렷해서 상황별로 갈라 써야 합니다:
 *  - `panTo`는 부드럽지만 **"이동 거리가 화면보다 크면 애니메이션 없이 이동"**(공식 문서)
 *  - `setBounds`는 항상 즉시 점프
 *  - `jump`는 `animate` 옵션을 주면 **레벨이 바뀌어도** 끝까지 보간 (측정 확인)
 */
interface BoundsBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

type ViewPlan =
  | { kind: "none" }
  | { kind: "pan"; lat: number; lng: number }
  | {
      kind: "flight";
      lat: number;
      lng: number;
      box: BoundsBox;
      /** true면 현재 레벨을 유지한 채 이동만 합니다. */
      keepLevel: boolean;
    };

function planMapView(map: KakaoMapInstance, markers: MapMarker[]): ViewPlan {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const marker of markers) {
    minLat = Math.min(minLat, marker.lat);
    maxLat = Math.max(maxLat, marker.lat);
    minLng = Math.min(minLng, marker.lng);
    maxLng = Math.max(maxLng, marker.lng);
  }

  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;

  if (maxLat - minLat < MIN_SPAN_DEG) {
    minLat = centerLat - MIN_SPAN_DEG / 2;
    maxLat = centerLat + MIN_SPAN_DEG / 2;
  }
  if (maxLng - minLng < MIN_SPAN_DEG) {
    minLng = centerLng - MIN_SPAN_DEG / 2;
    maxLng = centerLng + MIN_SPAN_DEG / 2;
  }

  const currentBounds = map.getBounds();
  const southWest = currentBounds.getSouthWest();
  const northEast = currentBounds.getNorthEast();
  const currentLatSpan = northEast.getLat() - southWest.getLat();
  const currentLngSpan = northEast.getLng() - southWest.getLng();

  const neededLatSpan = maxLat - minLat;
  const neededLngSpan = maxLng - minLng;

  const isZoomedOutTooFar =
    neededLatSpan < currentLatSpan * ZOOM_IN_RATIO &&
    neededLngSpan < currentLngSpan * ZOOM_IN_RATIO;
  const fitsAtCurrentLevel =
    neededLatSpan <= currentLatSpan * SAFE_FIT_RATIO &&
    neededLngSpan <= currentLngSpan * SAFE_FIT_RATIO;

  const box: BoundsBox = { minLat, maxLat, minLng, maxLng };

  if (fitsAtCurrentLevel && !isZoomedOutTooFar) {
    const currentCenter = map.getCenter();
    const latDelta = Math.abs(currentCenter.getLat() - centerLat);
    const lngDelta = Math.abs(currentCenter.getLng() - centerLng);

    const hasMovedEnough =
      latDelta > currentLatSpan * RECENTER_DEADZONE_RATIO ||
      lngDelta > currentLngSpan * RECENTER_DEADZONE_RATIO;
    if (!hasMovedEnough) return { kind: "none" };

    // 카카오 문서: panTo는 "이동할 거리가 지도 화면의 크기보다 클 경우 애니메이션 없이 이동한다".
    // 그런 장거리는 panTo로 보내면 그냥 순간이동하므로 jump로 날려보냅니다.
    const isLongMove =
      latDelta > currentLatSpan * LONG_MOVE_RATIO ||
      lngDelta > currentLngSpan * LONG_MOVE_RATIO;

    return isLongMove
      ? { kind: "flight", lat: centerLat, lng: centerLng, box, keepLevel: true }
      : { kind: "pan", lat: centerLat, lng: centerLng };
  }

  return {
    kind: "flight",
    lat: centerLat,
    lng: centerLng,
    box,
    keepLevel: false,
  };
}

/**
 * 시야 계획을 세우고 바로 실행합니다.
 *
 * 비행(jump)을 시작하면 끝나는 시각을 `flightEndsAtRef`에 남겨서,
 * 호출부가 그 동안 다음 갱신을 미룰 수 있게 합니다.
 */
function runViewPlan(
  sdk: KakaoMapsSdk,
  map: KakaoMapInstance,
  markers: MapMarker[],
  flightEndsAtRef: RefObject<number>,
) {
  const plan = planMapView(map, markers);
  if (plan.kind === "none") return;

  if (plan.kind === "pan") {
    map.panTo(new sdk.LatLng(plan.lat, plan.lng));
    return;
  }

  flightEndsAtRef.current = Date.now() + FLIGHT_MS + FLIGHT_SETTLE_MS;

  // 레벨을 그대로 두는 장거리 이동은 목표를 계산할 필요가 없습니다.
  if (plan.keepLevel) {
    map.jump(new sdk.LatLng(plan.lat, plan.lng), map.getLevel(), {
      animate: { duration: FLIGHT_MS },
    });
    return;
  }

  const bounds = new sdk.LatLngBounds();
  bounds.extend(new sdk.LatLng(plan.box.minLat, plan.box.minLng));
  bounds.extend(new sdk.LatLng(plan.box.maxLat, plan.box.maxLng));

  // jump에 넘길 목표 중심/레벨을 알아내는 방법이 setBounds를 실제로 호출해보는 것뿐입니다.
  // 호출 → 값 읽기 → 원위치를 한 동기 블록에서 처리하므로 중간 상태는 화면에 그려지지 않고,
  // 부수효과로 **목적지 타일을 미리 요청**해두는 효과가 있어 도착 시점의 빈 화면이 줄어듭니다.
  const previousCenter = map.getCenter();
  const previousLevel = map.getLevel();

  map.setBounds(
    bounds,
    BOUNDS_PADDING,
    BOUNDS_PADDING,
    BOUNDS_PADDING,
    BOUNDS_PADDING,
  );
  const targetCenter = map.getCenter();
  const targetLevel = map.getLevel();

  map.setLevel(previousLevel);
  map.setCenter(previousCenter);

  // 레벨이 바뀌어도 보간되는 유일한 경로입니다. (panTo는 장거리에서 애니메이션을 포기)
  map.jump(targetCenter, targetLevel, { animate: { duration: FLIGHT_MS } });
}

/**
 * [임시] 카카오 지도. 현재 페이지의 마커만 그리고, 그 마커가 전부 보이도록 시야를 맞춥니다.
 *
 * 무한스크롤 버전과 다른 점:
 *  - 마커가 "스크롤로 보이는 카드"가 아니라 **현재 페이지의 콘텐츠 전체**입니다.
 *  - 마커/카드 호버 강조를 위해 `hoveredId`를 밖에서 받습니다.
 *  - 하단에 "이 지역에서 검색" 버튼이 있습니다. (지금은 값만 밖으로 넘깁니다)
 */
export function KakaoMap({
  markers,
  hoveredId = null,
  onMarkerHover,
  onSearchArea,
  className,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<KakaoMapInstance | null>(null);
  const markerHandlesRef = useRef(new Map<string, MarkerHandle>());
  /** 진행 중인 jump 애니메이션이 끝나는 시각(ms). 그 전에는 시야 계산을 하면 안 됩니다. */
  const flightEndsAtRef = useRef(0);
  /**
   * 마커를 다시 그릴 때 지금 강조 상태를 이어붙이기 위한 값.
   * 마커 그리기 이펙트가 `hoveredId`에 의존하면 호버할 때마다 마커를 통째로 다시 만듭니다.
   */
  const hoveredIdRef = useRef<string | null>(hoveredId);
  /**
   * 최신 호버 콜백.
   * 마커 그리기 이펙트가 콜백에 직접 의존하면, 부모가 콜백을 새로 만들 때마다
   * 마커를 통째로 다시 그리게 되므로 ref로 우회합니다.
   */
  const onMarkerHoverRef = useRef(onMarkerHover);
  useEffect(() => {
    onMarkerHoverRef.current = onMarkerHover;
  }, [onMarkerHover]);

  const [isSdkReady, setIsSdkReady] = useState(false);
  const [hasSdkFailed, setHasSdkFailed] = useState(false);

  const appKey = env.kakaoMapAppKey;

  const handleSdkLoaded = useCallback(() => {
    // autoload=false로 받았으므로 여기서 직접 지도 모듈 로드를 지시합니다.
    getKakaoMapsSdk()?.load(() => setIsSdkReady(true));
  }, []);

  // 뒤로가기 등으로 이미 스크립트가 로드된 상태로 재마운트되면 onLoad가 안 불립니다.
  useEffect(() => {
    if (getKakaoMapsSdk()) handleSdkLoaded();
  }, [handleSdkLoaded]);

  // 지도 인스턴스는 한 번만 만듭니다.
  useEffect(() => {
    const sdk = getKakaoMapsSdk();
    const container = containerRef.current;
    if (!isSdkReady || !sdk || !container || mapRef.current) return;

    mapRef.current = new sdk.Map(container, {
      center: new sdk.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
      level: DEFAULT_LEVEL,
    });
  }, [isSdkReady]);

  // 마커 목록이 바뀔 때마다 오버레이를 다시 그리고 시야를 맞춥니다.
  // (페이지당 최대 16개라 diff 없이 통째로 교체해도 부담이 없습니다)
  useEffect(() => {
    const sdk = getKakaoMapsSdk();
    const map = mapRef.current;
    if (!sdk || !map) return;

    const handles = markerHandlesRef.current;

    const drawMarkers = () => {
      for (const handle of handles.values()) {
        handle.overlay.setMap(null);
      }
      handles.clear();

      for (const marker of markers) {
        const { root, pin, label } = createMarkerElement(marker, (id) =>
          onMarkerHoverRef.current?.(id),
        );

        const overlay = new sdk.CustomOverlay({
          position: new sdk.LatLng(marker.lat, marker.lng),
          content: root,
          xAnchor: 0.5,
          yAnchor: 0.5,
          zIndex: MARKER_Z_INDEX,
          // 이게 없으면 DOM이 마우스 이벤트를 못 받고 지도로 흘려보냅니다.
          clickable: true,
          map,
        });

        const handle: MarkerHandle = { overlay, pin, label };
        // 페이지를 넘기기 전에 올려둔 호버가 아직 살아 있을 수 있어 상태를 이어붙입니다.
        setMarkerHighlight(handle, marker.id === hoveredIdRef.current);
        handles.set(marker.id, handle);
      }
    };

    // 마커가 없으면 시야는 그대로 두고 지우기만 합니다.
    drawMarkers();
    if (markers.length === 0) return;

    // 비행 중이면 지도 상태가 불안정해 목표 계산이 틀어집니다. 끝난 뒤 다시 계산합니다.
    const remainingFlightMs = flightEndsAtRef.current - Date.now();
    if (remainingFlightMs > 0) {
      const timer = window.setTimeout(() => {
        // 지연된 만큼 지도가 움직였으니, 계획은 이 시점에 새로 세웁니다.
        runViewPlan(sdk, map, markers, flightEndsAtRef);
      }, remainingFlightMs);
      return () => window.clearTimeout(timer);
    }

    runViewPlan(sdk, map, markers, flightEndsAtRef);
  }, [markers, isSdkReady]);

  // 강조 대상이 바뀌면 오버레이는 그대로 두고 클래스만 갈아끼웁니다.
  useEffect(() => {
    hoveredIdRef.current = hoveredId;
    for (const [id, handle] of markerHandlesRef.current) {
      setMarkerHighlight(handle, id === hoveredId);
    }
  }, [hoveredId]);

  const handleSearchArea = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const center = map.getCenter();
    const northEast = map.getBounds().getNorthEast();

    onSearchArea?.(
      toSearchArea(
        { lat: center.getLat(), lng: center.getLng() },
        { lat: northEast.getLat(), lng: northEast.getLng() },
      ),
    );
  }, [onSearchArea]);

  if (!appKey) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-zinc-100 p-6 text-center",
          className,
        )}
      >
        <p className="text-body-medium text-zinc-500">
          지도를 표시하려면 <code>.env</code>에{" "}
          <code>NEXT_PUBLIC_KAKAO_MAP_APP_KEY</code>를 채워주세요.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("relative bg-zinc-100", className)}>
      <Script
        src={buildKakaoMapSdkUrl(appKey)}
        strategy="afterInteractive"
        onLoad={handleSdkLoaded}
        onError={() => setHasSdkFailed(true)}
      />
      <div ref={containerRef} className="h-full w-full" />

      {isSdkReady && onSearchArea && (
        <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
          <Button variant="secondary" size="sm" onClick={handleSearchArea}>
            <Calendar_1 />이 지역에서 검색
          </Button>
        </div>
      )}

      {!isSdkReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 p-6 text-center">
          {hasSdkFailed ? (
            // 가장 흔한 원인이 도메인 미등록이라 안내를 같이 띄웁니다.
            // (미등록 시 카카오가 JS 대신 401 JSON을 주고, 브라우저는 ERR_BLOCKED_BY_ORB로 막습니다)
            <p className="text-body-medium text-zinc-500">
              지도 SDK를 불러오지 못했습니다. Kakao Developers &gt; 앱 설정 &gt;
              플랫폼 &gt; Web에 현재 접속 도메인이 등록되어 있는지, 키가
              올바른지 확인해주세요.
            </p>
          ) : (
            <p className="text-body-medium text-zinc-500">지도 불러오는 중…</p>
          )}
        </div>
      )}
    </div>
  );
}
