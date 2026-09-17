"use client";

import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";

export interface MapMarkerItem {
  id: string;
  /** 위도 (목록 API의 `mapy`). */
  lat: number;
  /** 경도 (목록 API의 `mapx`). */
  lng: number;
}

interface OverlayEntry {
  overlay: kakao.maps.CustomOverlay;
  root: Root;
}

interface Options<T extends MapMarkerItem> {
  mapRef: RefObject<kakao.maps.Map | null>;
  isReady: boolean;
  items: T[];
  /**
   * 마커 하나를 그리는 React 엘리먼트.
   *
   * **`useCallback`으로 감싸세요.** 이 함수의 정체성이 바뀔 때마다 마커를
   * 다시 렌더링하므로, hover·선택 상태처럼 마커 모양에 영향을 주는 값만
   * 의존성에 넣으면 필요한 순간에만 갱신됩니다.
   */
  renderMarker: (item: T) => ReactNode;
  /** `items`가 바뀔 때 전부 보이도록 지도 범위를 맞출지. 기본 true. */
  autoFitBounds?: boolean;
  /** `setBounds` 여백(px). */
  boundsPadding?: number;
}

/**
 * `createRoot`로 만든 오버레이 루트는 React 트리 바깥(카카오맵 오버레이 DOM)에
 * 붙어 있지만, useEffect 안에서 동기로 unmount()를 호출하면 "Attempted to
 * synchronously unmount a root while React was already rendering" 경고가
 * 납니다 — 특히 개발 모드에서 StrictMode가 effect를 마운트→클린업→재마운트로
 * 한 번에 몰아 실행할 때 재현됩니다. 다음 마이크로태스크로 미뤄 React가 현재
 * 렌더링을 끝낸 뒤 unmount되도록 합니다.
 */
function unmountDeferred(root: Root) {
  queueMicrotask(() => root.unmount());
}

/**
 * 카카오맵 마커를 **실제 React 컴포넌트로** 그립니다.
 *
 * `CustomOverlay` + `react-dom/client`의 `createRoot` 조합이라, 마커 내용에
 * Tailwind 토큰과 기존 컴포넌트를 그대로 쓸 수 있습니다 — 문자열이나 인라인
 * 스타일로 마커 HTML을 조립하지 않아도 됩니다.
 *
 * 마커 루트는 앱 루트와 **별개의 React 트리**라 Provider 컨텍스트를 물려받지
 * 못합니다. 마커 안에서 TanStack Query를 쓰는 경우가 많아(위시 토글 등)
 * `QueryClientProvider`만 같은 인스턴스로 여기서 다시 감싸 줍니다.
 */
export function useKakaoMapMarkers<T extends MapMarkerItem>({
  mapRef,
  isReady,
  items,
  renderMarker,
  autoFitBounds = true,
  boundsPadding = 64,
}: Options<T>) {
  const queryClient = useQueryClient();
  const markersRef = useRef<Map<string, OverlayEntry>>(new Map());
  const defaultBoundsRef = useRef<kakao.maps.LatLngBounds | null>(null);

  // 마커 생성/제거 + 전체가 보이도록 범위 조정
  useEffect(() => {
    const map = mapRef.current;
    if (!isReady || !map) return;

    const kakaoMaps = window.kakao.maps;
    const ids = new Set(items.map((item) => item.id));

    markersRef.current.forEach((entry, id) => {
      if (ids.has(id)) return;
      entry.overlay.setMap(null);
      unmountDeferred(entry.root);
      markersRef.current.delete(id);
    });

    items.forEach((item) => {
      if (markersRef.current.has(item.id)) return;

      const container = document.createElement("div");
      // 마커가 전부 원형 배지(핀 모양이 아님)라 좌표가 배지의 "중심"과 일치해야 합니다.
      // 카카오의 xAnchor/yAnchor는 오버레이를 만드는 시점의 content 크기로 오프셋을 계산하는데,
      // 이 시점엔 React가 아직 아무것도 렌더링하지 않아 content가 0×0이라 오프셋이 0으로 고정돼 버립니다
      // (= 배지가 실제 좌표의 오른쪽 아래로 통째로 밀려보임 — 카카오 공식 문서의 containerPointFromCoords도 "좌상단 기준"이라고 명시).
      // 지도를 확대/이동하면 카카오가 일부 오버레이만 다시 그리며
      // 이 오프셋을 재계산해 몇 개만 우연히 정상으로 보이는 버그로 이어져서,
      // 카카오의 앵커 계산에 의존하지 않고 CSS `transform`으로 직접 중앙 정렬합니다
      // — 퍼센트 기반 transform은 페인트 시점의 실제 크기를 쓰므로 렌더 타이밍과 무관하게 항상 정확합니다.
      container.style.transform = "translate(-50%, -50%)";
      const overlay = new kakaoMaps.CustomOverlay({
        position: new kakaoMaps.LatLng(item.lat, item.lng),
        content: container,
        xAnchor: 0,
        yAnchor: 0,
        map,
      });

      markersRef.current.set(item.id, {
        overlay,
        root: createRoot(container),
      });
    });

    if (items.length > 0) {
      const bounds = new kakaoMaps.LatLngBounds();
      items.forEach((item) =>
        bounds.extend(new kakaoMaps.LatLng(item.lat, item.lng)),
      );
      defaultBoundsRef.current = bounds;
      if (autoFitBounds) map.setBounds(bounds, boundsPadding);
    }
  }, [mapRef, isReady, items, autoFitBounds, boundsPadding]);

  // 언마운트 시 모든 오버레이 정리
  useEffect(() => {
    const markers = markersRef.current;

    return () => {
      markers.forEach(({ overlay, root }) => {
        overlay.setMap(null);
        unmountDeferred(root);
      });
      markers.clear();
    };
  }, []);

  // 마커 내용 렌더 (hover·선택 상태 반영)
  useEffect(() => {
    if (!isReady) return;
    items.forEach((item) => {
      const entry = markersRef.current.get(item.id);
      if (!entry) return;

      entry.root.render(
        <QueryClientProvider client={queryClient}>
          {renderMarker(item)}
        </QueryClientProvider>,
      );
    });
  }, [isReady, items, renderMarker, queryClient]);

  /** 마커 전체가 보이던 처음 범위로 되돌립니다. */
  const resetBounds = useCallback(() => {
    const map = mapRef.current;
    const bounds = defaultBoundsRef.current;
    if (!map || !bounds) return;
    map.setBounds(bounds, boundsPadding);
  }, [mapRef, boundsPadding]);

  return { resetBounds };
}
