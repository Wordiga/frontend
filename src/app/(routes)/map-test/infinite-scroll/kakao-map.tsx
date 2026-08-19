"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Script from "next/script";

import { env } from "@/shared/config/env";
import { cn } from "@/shared/lib/utils";

import {
  buildKakaoMapSdkUrl,
  getKakaoMapsSdk,
  type KakaoCustomOverlay,
  type KakaoMap as KakaoMapInstance,
  type KakaoMapsSdk,
  type KakaoMarker,
} from "./kakao-map-sdk";

export interface MapMarker {
  id: string;
  title: string;
  /** 위도 (`mapy`) */
  lat: number;
  /** 경도 (`mapx`) */
  lng: number;
}

interface Props {
  markers: MapMarker[];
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
/**
 * 중심이 이 비율(화면 크기 대비)보다 적게 움직였으면 무시합니다.
 * 스크롤을 아주 조금 했을 때 지도가 미세하게 떠는 걸 막는 용도.
 */
const RECENTER_DEADZONE_RATIO = 0.04;
/**
 * 중심 이동량이 화면 크기의 이 비율을 넘으면 panTo 대신 jump로 날려보냅니다.
 * 카카오 문서상 panTo는 "이동할 거리가 지도 화면의 크기보다 클 경우" 애니메이션을 포기합니다.
 */
const LONG_MOVE_RATIO = 0.8;
/**
 * 줌이 바뀌는 재조정을 애니메이션할 시간(ms).
 *
 * 이 시간 동안 지도가 미끄러지듯 이동하고, 그 사이 목적지 타일이 도착합니다.
 * 너무 짧으면 타일이 못 따라와 도착 시점에 빈 화면이 보입니다.
 */
const FLIGHT_MS = 500;
/**
 * 비행이 끝난 뒤 지도 상태가 안정될 때까지 두는 여유(ms).
 *
 * 비행 중에 `setBounds`로 목표 레벨을 계산하면 **엉뚱한 값이 나옵니다.**
 * (실측: 레벨 4에서 위도폭 0.71도 영역을 넣었는데 4가 그대로 반환 — 정상이면 10 근처)
 * 그래서 비행이 끝날 때까지 다음 시야 갱신을 미룹니다.
 */
const FLIGHT_SETTLE_MS = 80;

/** 마커 아래에 붙일 관광지 이름표. 백엔드 문자열이라 textContent로만 넣습니다. */
function createLabelElement(title: string) {
  const label = document.createElement("div");
  label.className =
    "text-body-small-bold max-w-35 truncate rounded-md border border-border bg-white px-1.5 py-0.5 text-zinc-900 shadow-sm";
  label.textContent = title;
  return label;
}

/**
 * 마커가 전부 보이도록 시야를 어떻게 옮길지 정합니다.
 *
 * 카카오맵의 이동 API는 각자 한계가 뚜렷해서 상황별로 갈라 써야 합니다:
 *  - `panTo`는 부드럽지만 **"이동 거리가 화면보다 크면 애니메이션 없이 이동"**(공식 문서)
 *  - `setBounds`는 항상 즉시 점프
 *  - `jump`는 `animate` 옵션을 주면 **레벨이 바뀌어도** 끝까지 보간 (측정 확인)
 *
 * 그래서:
 *  - `none`   : 중심이 거의 그대로 → 아무것도 안 함
 *  - `pan`    : 가까운 이동 + 현재 레벨로 담김 → panTo
 *  - `flight` : 먼 이동이거나 줌을 바꿔야 함 → jump(animate)
 *
 * `pan`/`keepLevel` 경로는 마커 범위가 화면의 SAFE_FIT_RATIO 이하임이 보장되므로,
 * 중심만 맞춰도 마커는 전부 화면 안에 들어옵니다.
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
 * [임시] 카카오 지도. 전달받은 마커만 그리고, 그 마커가 전부 보이도록 시야를 맞춥니다.
 *
 * 지도 → 목록 방향 동기화는 하지 않습니다. (목록이 항상 기준)
 */
export function KakaoMap({ markers, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<KakaoMapInstance | null>(null);
  const markerObjectsRef = useRef<KakaoMarker[]>([]);
  const labelObjectsRef = useRef<KakaoCustomOverlay[]>([]);
  /** 진행 중인 jump 애니메이션이 끝나는 시각(ms). 그 전에는 시야 계산을 하면 안 됩니다. */
  const flightEndsAtRef = useRef(0);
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

  // 마커 목록이 바뀔 때마다 마커/이름표를 다시 그리고 시야를 맞춥니다.
  // (테스트 목적이라 diff 없이 통째로 교체 — 화면에 보이는 카드 수만큼이라 부담이 없습니다)
  useEffect(() => {
    const sdk = getKakaoMapsSdk();
    const map = mapRef.current;
    const container = containerRef.current;
    if (!sdk || !map || !container) return;

    const drawMarkers = () => {
      for (const label of labelObjectsRef.current) {
        label.setMap(null);
      }
      for (const marker of markerObjectsRef.current) {
        marker.setMap(null);
      }

      const nextMarkers: KakaoMarker[] = [];
      const nextLabels: KakaoCustomOverlay[] = [];

      for (const marker of markers) {
        const position = new sdk.LatLng(marker.lat, marker.lng);
        nextMarkers.push(
          new sdk.Marker({ position, title: marker.title, map }),
        );
        nextLabels.push(
          new sdk.CustomOverlay({
            position,
            content: createLabelElement(marker.title),
            // 핀 끝이 좌표에 닿으므로, 이름표는 그 아래에 붙입니다.
            yAnchor: 0,
            zIndex: 1,
            map,
          }),
        );
      }

      markerObjectsRef.current = nextMarkers;
      labelObjectsRef.current = nextLabels;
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

    // 마커를 먼저 그려두면, 줌이 바뀌는 재조정에서도 새 마커가 함께 날아 들어옵니다.
    runViewPlan(sdk, map, markers, flightEndsAtRef);
  }, [markers, isSdkReady]);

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
