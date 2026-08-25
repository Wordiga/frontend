"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { LocateFixed, Minus, Plus } from "lucide-react";

import { loadKakaoMapsSdk } from "@/shared/lib/kakao-map-sdk";
import { openTourismContentDetail } from "@/shared/lib/tourism-content-url";

import type { Wish } from "@/entities/wish/model/types";

import {
  WishFolderDetailMapMarker,
  WishFolderDetailMapPreviewCard,
} from "./wish-folder-detail-map-marker";

interface Props {
  /** 현재 페이지에 보이는 위시만 전달합니다 — 지도는 그 항목만 마커로 그립니다. */
  wishes: Wish[];
  folderName: string;
}

interface OverlayEntry {
  overlay: kakao.maps.CustomOverlay;
  root: Root;
}

/** 충청남도 대략 중심 — 실제 마커가 생기는 즉시 setBounds로 다시 맞춰지므로 잠깐만 쓰입니다. */
const DEFAULT_CENTER = { lat: 36.5, lng: 126.8 };

/** 미리보기 카드 크기와 마커 위 여백 — 카드를 지도 컨테이너 안쪽으로 clamp하는 데 씁니다. */
const PREVIEW_CARD_WIDTH = 274;
const PREVIEW_CARD_HEIGHT = 260;
const PREVIEW_GAP = 16;
const PREVIEW_EDGE_PADDING = 12;
const MARKER_SIZE = 32;

/** 마커 hover → 카드로 마우스가 옮겨가는 동안 카드가 사라지지 않게 주는 여유 시간(ms). */
const HOVER_HIDE_DELAY = 150;

type PositionedWish = Wish & { mapx: number; mapy: number };

function hasPosition(wish: Wish): wish is PositionedWish {
  return wish.mapx != null && wish.mapy != null;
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

export function WishFolderDetailMap({ wishes, folderName }: Props) {
  // 마커는 createRoot로 만든 별도 React 트리(카카오맵 CustomOverlay)라 앱
  // 루트의 QueryClientProvider 컨텍스트를 물려받지 못합니다. 같은 클라이언트
  // 인스턴스로 직접 다시 감싸줍니다. (미리보기 카드는 일반 React 엘리먼트로
  // 그려서 이 문제가 없습니다 — 아래 previewPosition 참고.)
  const queryClient = useQueryClient();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const markersRef = useRef<Map<string, OverlayEntry>>(new Map());
  const defaultBoundsRef = useRef<kakao.maps.LatLngBounds | null>(null);
  const wishesRef = useRef<Wish[]>(wishes);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // 미리보기 카드는 카카오맵 오버레이가 아니라 일반 React 엘리먼트로 그립니다 —
  // 지도 컨테이너 안쪽으로 항상 clamp해야 해서(에어비앤비 패턴), LatLng 앵커
  // 기반인 CustomOverlay의 xAnchor/yAnchor 반전만으로는 화면 밖으로 나가는
  // 경우를 다 막을 수 없었습니다.
  const [previewPosition, setPreviewPosition] = useState<{
    wish: Wish;
    left: number;
    top: number;
  } | null>(null);

  // 최신 wishes를 ref에 미러링합니다 — 이펙트 안(useEffect)에서만 써야 concurrent
  // 렌더링에서 안전합니다 (렌더 중 ref 쓰기는 eslint-plugin-react-hooks가 금지).
  useEffect(() => {
    wishesRef.current = wishes;
  }, [wishes]);

  const cancelHide = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  const showHover = (contentId: string) => {
    cancelHide();
    setHoveredId(contentId);
  };

  const scheduleHide = () => {
    cancelHide();
    hideTimeoutRef.current = setTimeout(() => {
      setHoveredId(null);
    }, HOVER_HIDE_DELAY);
  };

  // 지도 초기화 (1회)
  useEffect(() => {
    let cancelled = false;
    const markers = markersRef.current;

    loadKakaoMapsSdk()
      .then((kakaoMaps) => {
        if (cancelled || !containerRef.current) return;

        mapRef.current = new kakaoMaps.Map(containerRef.current, {
          center: new kakaoMaps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          level: 8,
        });

        setIsReady(true);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("카카오맵 SDK 로드 실패", error);
        setLoadFailed(true);
      });

    return () => {
      cancelled = true;
      markers.forEach(({ overlay, root }) => {
        overlay.setMap(null);
        unmountDeferred(root);
      });
      markers.clear();

      mapRef.current = null;
    };
  }, []);

  // 마커 생성/제거 + 현재 페이지 위시들이 모두 보이도록 범위 조정
  useEffect(() => {
    const map = mapRef.current;
    if (!isReady || !map) return;

    const kakaoMaps = window.kakao.maps;
    const visible = wishes.filter(hasPosition);
    const visibleIds = new Set(visible.map((wish) => wish.contentId));

    markersRef.current.forEach((entry, contentId) => {
      if (visibleIds.has(contentId)) return;
      entry.overlay.setMap(null);
      unmountDeferred(entry.root);
      markersRef.current.delete(contentId);
    });

    visible.forEach((wish) => {
      if (markersRef.current.has(wish.contentId)) return;

      const container = document.createElement("div");
      const overlay = new kakaoMaps.CustomOverlay({
        position: new kakaoMaps.LatLng(wish.mapy, wish.mapx),
        content: container,
        xAnchor: 0.5,
        yAnchor: 1,
        map,
      });

      markersRef.current.set(wish.contentId, {
        overlay,
        root: createRoot(container),
      });
    });

    if (visible.length > 0) {
      const bounds = new kakaoMaps.LatLngBounds();
      visible.forEach((wish) =>
        bounds.extend(new kakaoMaps.LatLng(wish.mapy, wish.mapx)),
      );
      defaultBoundsRef.current = bounds;
      map.setBounds(bounds, 64);
    }
  }, [isReady, wishes]);

  // 마커 hover/select 스타일 반영
  useEffect(() => {
    if (!isReady) return;

    const wishById = new Map(wishes.map((wish) => [wish.contentId, wish]));

    markersRef.current.forEach((entry, contentId) => {
      const wish = wishById.get(contentId);
      if (!wish) return;

      entry.root.render(
        <QueryClientProvider client={queryClient}>
          <WishFolderDetailMapMarker
            wish={wish}
            isHovered={hoveredId === contentId}
            isSelected={selectedId === contentId}
            onEnter={() => showHover(contentId)}
            onLeave={scheduleHide}
            onClick={() => {
              setSelectedId(contentId);
              openTourismContentDetail(contentId);
            }}
          />
        </QueryClientProvider>,
      );
    });
    // showHover/scheduleHide는 매 렌더 새로 만들어지는 클로저지만 참조하는
    // 상태(hideTimeoutRef)가 안정적이라 의존성에서 제외해도 안전합니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady, wishes, hoveredId, selectedId, queryClient]);

  // 미리보기 카드 위치: hover가 바뀔 때 마커의 실제 화면 픽셀 좌표를 구해
  // "마커 바로 위, 가로 중앙"을 이상적인 위치로 삼되, 지도 컨테이너 경계
  // 안쪽으로 항상 clamp합니다 — 마커가 어디 있든 카드는 지도 안에서만 뜹니다.
  useEffect(() => {
    const map = mapRef.current;
    const container = containerRef.current;
    if (!isReady || !map || !container) {
      setPreviewPosition(null);
      return;
    }

    const hoveredWish = hoveredId
      ? wishesRef.current.find((wish) => wish.contentId === hoveredId)
      : undefined;

    if (!hoveredWish || !hasPosition(hoveredWish)) {
      setPreviewPosition(null);
      return;
    }

    const position = new window.kakao.maps.LatLng(
      hoveredWish.mapy,
      hoveredWish.mapx,
    );
    // 지도 컨테이너(화면) 기준 픽셀 좌표가 필요합니다. `pointFromCoords`는
    // 오버레이 레이어 내부 좌표계라 컨테이너 크기와 비교할 수 없습니다.
    const point = map.getProjection().containerPointFromCoords(position);

    const idealLeft = point.x - PREVIEW_CARD_WIDTH / 2;
    const idealTop = point.y - MARKER_SIZE - PREVIEW_GAP - PREVIEW_CARD_HEIGHT;

    const left = Math.min(
      Math.max(idealLeft, PREVIEW_EDGE_PADDING),
      container.clientWidth - PREVIEW_CARD_WIDTH - PREVIEW_EDGE_PADDING,
    );
    const top = Math.min(
      Math.max(idealTop, PREVIEW_EDGE_PADDING),
      container.clientHeight - PREVIEW_CARD_HEIGHT - PREVIEW_EDGE_PADDING,
    );

    setPreviewPosition({ wish: hoveredWish, left, top });
  }, [isReady, hoveredId]);

  const zoomBy = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.setLevel(map.getLevel() + delta);
  };

  const resetView = () => {
    const map = mapRef.current;
    const bounds = defaultBoundsRef.current;
    if (!map || !bounds) return;
    map.setBounds(bounds, 64);
  };

  return (
    <div className="relative h-full w-full bg-zinc-100">
      <div ref={containerRef} className="h-full w-full" />

      {loadFailed && (
        <p className="text-body-small absolute inset-0 flex items-center justify-center px-6 text-center text-zinc-500">
          지도를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}

      {previewPosition && (
        <div
          className="absolute z-30"
          style={{ left: previewPosition.left, top: previewPosition.top }}
        >
          <WishFolderDetailMapPreviewCard
            wish={previewPosition.wish}
            folderName={folderName}
            onMouseEnter={cancelHide}
            onMouseLeave={scheduleHide}
          />
        </div>
      )}

      <div className="absolute right-5 bottom-5 z-30 flex flex-col gap-2">
        <div className="flex w-10 flex-col overflow-hidden rounded-full border border-zinc-200 bg-white shadow-lg">
          <button
            type="button"
            aria-label="지도 확대"
            onClick={() => zoomBy(-1)}
            className="flex items-center justify-center p-2.5 hover:bg-zinc-50"
          >
            <Plus className="size-5 text-zinc-800" />
          </button>
          <button
            type="button"
            aria-label="지도 축소"
            onClick={() => zoomBy(1)}
            className="flex items-center justify-center border-t border-zinc-200 p-2.5 hover:bg-zinc-50"
          >
            <Minus className="size-5 text-zinc-800" />
          </button>
        </div>

        <button
          type="button"
          aria-label="원래 위치로 돌아가기"
          onClick={resetView}
          className="flex size-10 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-lg hover:bg-zinc-50"
        >
          <LocateFixed className="size-5 text-zinc-800" />
        </button>
      </div>
    </div>
  );
}
