/**
 * [임시] 카카오 지도 SDK 타입 선언.
 *
 * `@types/kakao.maps.d.ts` 같은 외부 타입 패키지를 붙이지 않고,
 * 이 테스트 페이지가 실제로 호출하는 API만 최소한으로 선언합니다.
 * (테스트가 끝나면 이 폴더째로 삭제됩니다)
 */

export interface KakaoLatLng {
  getLat(): number;
  getLng(): number;
}

export interface KakaoLatLngBounds {
  extend(latlng: KakaoLatLng): void;
  getSouthWest(): KakaoLatLng;
  getNorthEast(): KakaoLatLng;
}

export interface KakaoMarker {
  setMap(map: KakaoMap | null): void;
}

/** 마커 옆 이름표처럼 임의의 DOM을 지도 좌표에 붙이는 오버레이. */
export interface KakaoCustomOverlay {
  setMap(map: KakaoMap | null): void;
}

export interface KakaoMap {
  /** 지정한 영역이 모두 보이도록 중심/레벨을 조정합니다. 패딩 단위는 px. */
  setBounds(
    bounds: KakaoLatLngBounds,
    paddingTop?: number,
    paddingRight?: number,
    paddingBottom?: number,
    paddingLeft?: number,
  ): void;
  /**
   * 중심을 부드럽게 이동합니다. **레벨이 그대로일 때만** 애니메이션이 돌고,
   * 레벨이 바뀌면 타일을 다시 그리면서 화면이 잠깐 비므로 setBounds와 다를 바 없습니다.
   */
  panTo(latlng: KakaoLatLng): void;
  /**
   * 중심과 레벨을 **동시에** 바꿉니다. `animate` 옵션을 주면 레벨이 달라져도 보간됩니다.
   * (panTo는 이동 거리가 화면보다 크면 애니메이션을 포기하지만, jump는 끝까지 보간합니다)
   */
  jump(
    center: KakaoLatLng,
    level: number,
    options?: { animate?: boolean | { duration?: number } },
  ): void;
  getBounds(): KakaoLatLngBounds;
  getCenter(): KakaoLatLng;
  getLevel(): number;
  setCenter(latlng: KakaoLatLng): void;
  setLevel(level: number): void;
  /** 컨테이너 크기가 바뀐 뒤 지도 렌더링을 다시 맞춥니다. */
  relayout(): void;
}

export interface KakaoMapsSdk {
  /** `autoload=false`로 불러왔을 때, 실제 지도 객체 준비가 끝나면 콜백을 호출합니다. */
  load(callback: () => void): void;
  Map: new (
    container: HTMLElement,
    options: { center: KakaoLatLng; level: number },
  ) => KakaoMap;
  LatLng: new (lat: number, lng: number) => KakaoLatLng;
  LatLngBounds: new () => KakaoLatLngBounds;
  Marker: new (options: {
    position: KakaoLatLng;
    title?: string;
    map?: KakaoMap;
  }) => KakaoMarker;
  CustomOverlay: new (options: {
    position: KakaoLatLng;
    content: HTMLElement | string;
    /** 0이면 content의 위쪽 끝이 position에 붙습니다. (마커 아래에 이름표를 다는 용도) */
    yAnchor?: number;
    xAnchor?: number;
    zIndex?: number;
    clickable?: boolean;
    map?: KakaoMap;
  }) => KakaoCustomOverlay;
}

/** 지도 SDK 스크립트 URL. `autoload=false`로 받아 로드 시점을 직접 제어합니다. */
export function buildKakaoMapSdkUrl(appKey: string) {
  return `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false`;
}

/**
 * `window.kakao.maps` 접근 지점.
 * 전역 타입을 오염시키지 않도록 여기서 한 번만 캐스팅합니다.
 */
export function getKakaoMapsSdk(): KakaoMapsSdk | null {
  if (typeof window === "undefined") return null;
  const globalWithKakao = window as unknown as {
    kakao?: { maps?: KakaoMapsSdk };
  };
  return globalWithKakao.kakao?.maps ?? null;
}
