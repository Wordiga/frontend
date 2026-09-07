/**
 * 카카오맵 JS SDK 최소 타입 선언.
 *
 * 공식 `@types` 패키지가 없고(스크립트 태그로 로드), 이 프로젝트에서 실제로
 * 쓰는 표면(지도 생성·좌표·커스텀 오버레이)만 선언합니다. 전체 SDK 명세가
 * 필요해지면 이 파일을 확장하세요.
 */

declare namespace kakao.maps {
  class LatLng {
    constructor(lat: number, lng: number);
    getLat(): number;
    getLng(): number;
  }

  interface MapOptions {
    center: LatLng;
    level?: number;
  }

  class Map {
    constructor(container: HTMLElement, options: MapOptions);
    setCenter(latlng: LatLng): void;
    getCenter(): LatLng;
    setLevel(level: number): void;
    getLevel(): number;
    setBounds(bounds: LatLngBounds, padding?: number): void;
    relayout(): void;
    getProjection(): Projection;
  }

  interface Point {
    x: number;
    y: number;
  }

  interface Projection {
    /**
     * 좌표를 지도 내부 타일 레이어 기준 픽셀 좌표로 변환합니다(오버레이 레이어
     * 자체가 지도와 함께 움직이는 좌표계). 컨테이너 화면 기준 좌표가 필요하면
     * {@link containerPointFromCoords}를 쓰세요 — 헷갈리기 쉬운 부분입니다.
     */
    pointFromCoords(latlng: LatLng): Point;
    /** 좌표를 지도 컨테이너(화면) 기준 픽셀 좌표로 변환합니다 — 오버레이가 화면 밖으로 나가는지 판단할 때 이걸 씁니다. */
    containerPointFromCoords(latlng: LatLng): Point;
  }

  interface CustomOverlayOptions {
    position: LatLng;
    content: HTMLElement;
    map?: Map;
    xAnchor?: number;
    yAnchor?: number;
    zIndex?: number;
  }

  class CustomOverlay {
    constructor(options: CustomOverlayOptions);
    setMap(map: Map | null): void;
    setPosition(latlng: LatLng): void;
  }

  class LatLngBounds {
    extend(latlng: LatLng): void;
  }

  interface PolylineOptions {
    path?: LatLng[];
    strokeWeight?: number;
    strokeColor?: string;
    strokeOpacity?: number;
    /** 'solid' | 'shortdash' | 'shortdot' | 'shortdashdot' | 'shortdashdotdot' | 'dot' | 'dash' | 'dashdot' | 'longdash' | 'longdashdot' | 'longdashdotdot' */
    strokeStyle?: string;
  }

  class Polyline {
    constructor(options: PolylineOptions);
    setMap(map: Map | null): void;
    setPath(path: LatLng[]): void;
  }

  const event: {
    addListener: (
      target: unknown,
      type: string,
      handler: (...args: unknown[]) => void,
    ) => void;
    removeListener: (
      target: unknown,
      type: string,
      handler: (...args: unknown[]) => void,
    ) => void;
  };

  function load(callback: () => void): void;
}

interface Window {
  kakao: {
    maps: typeof kakao.maps;
  };
}
