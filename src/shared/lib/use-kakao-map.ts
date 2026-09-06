"use client";

import { useEffect, useRef, useState } from "react";

import { loadKakaoMapsSdk } from "./kakao-map-sdk";

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

/**
 * 충청남도 대략 중심. 마커가 생기는 즉시 `setBounds`로 다시 맞춰지므로
 * 지도가 처음 뜨는 순간에만 쓰입니다.
 */
export const CHUNGNAM_CENTER: LatLngLiteral = { lat: 36.5, lng: 126.8 };

interface Options {
  /** 최초 중심 좌표. 이후 변경은 `mapRef.current`로 직접 하세요. */
  center?: LatLngLiteral;
  /** 카카오맵 레벨. 숫자가 **작을수록 확대**입니다. */
  level?: number;
}

/**
 * 카카오맵 인스턴스를 만들고 생명주기를 관리합니다.
 *
 * `"use client"` + 컨테이너가 마운트된 뒤(`useEffect`)에만 SDK를 로드하므로
 * 호출부에서 `dynamic(..., { ssr: false })`로 감쌀 필요가 없습니다.
 *
 * SDK 로드가 실패해도(네트워크 차단·앱키 미설정·도메인 미등록) 예외를 던지지
 * 않고 `loadFailed`만 세웁니다 — 지도 자리에 안내 문구를 보여주고 나머지
 * 화면은 정상 동작시키기 위해서입니다.
 */
export function useKakaoMap({
  center = CHUNGNAM_CENTER,
  level = 8,
}: Options = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // 최초 옵션만 붙잡아 둡니다. 매 렌더 새 객체가 와도 지도를 다시 만들지 않습니다.
  const initialOptionsRef = useRef({ center, level });

  useEffect(() => {
    let cancelled = false;
    const initial = initialOptionsRef.current;

    loadKakaoMapsSdk()
      .then((kakaoMaps) => {
        if (cancelled || !containerRef.current) return;

        mapRef.current = new kakaoMaps.Map(containerRef.current, {
          center: new kakaoMaps.LatLng(initial.center.lat, initial.center.lng),
          level: initial.level,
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
      mapRef.current = null;
    };
  }, []);

  /*
   * 지도는 생성 시점의 컨테이너 크기를 기준으로 타일을 그리고, 그 뒤 크기가
   * 바뀌어도 스스로 다시 그리지 않습니다. 반응형 레이아웃(`hidden lg:flex`)이나
   * 창 크기 변경으로 컨테이너가 나중에 커지면 타일이 일부만 채워진 채 남아서,
   * 크기 변화를 관찰해 `relayout()`을 불러줍니다.
   */
  useEffect(() => {
    const container = containerRef.current;
    if (!isReady || !container) return;

    const observer = new ResizeObserver(() => mapRef.current?.relayout());
    observer.observe(container);

    return () => observer.disconnect();
  }, [isReady]);

  /** 카카오맵은 레벨이 작을수록 확대라, 확대는 `-1`입니다. */
  const zoomBy = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.setLevel(map.getLevel() + delta);
  };

  return { containerRef, mapRef, isReady, loadFailed, zoomBy };
}
