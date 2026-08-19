/**
 * [임시] "이 지역에서 검색"이 만들어낼 검색 조건.
 *
 * 필드 이름은 관광 콘텐츠 목록 API의 좌표 필드(`mapx`=경도, `mapy`=위도)를 그대로 따릅니다.
 * 백엔드에 반경 검색 파라미터가 생기면 이 값을 그대로 실어 보내면 됩니다.
 * (지금은 화면에 값만 띄웁니다 — 실제 조회에는 쓰지 않습니다)
 */
export interface MapSearchArea {
  /** 지도 중심의 경도. */
  mapx: number;
  /** 지도 중심의 위도. */
  mapy: number;
  /** 검색 반경(m). */
  radiusM: number;
}

interface LatLngLike {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6_371_008.8;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

/**
 * 두 좌표 사이의 대권 거리(m). 하버사인 공식.
 *
 * 카카오 SDK에는 거리 계산 유틸이 따로 없고(`Polyline.getLength()`가 유일),
 * 그것 하나 때문에 폴리라인을 만들 이유가 없어 직접 계산합니다.
 */
export function getDistanceMeters(a: LatLngLike, b: LatLngLike) {
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLng = toRadians(b.lng - a.lng);

  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      Math.sin(deltaLng / 2) ** 2;

  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * 현재 지도 시야를 반경 검색 조건으로 바꿉니다.
 *
 * 반경은 **중심 → 시야 모서리** 거리로 잡습니다.
 * 화면에 보이는 영역이 원 안에 전부 들어가므로 "보이는데 결과에 없는" 콘텐츠가
 * 생기지 않습니다. 대신 원이 화면보다 커서 모서리 바깥 결과가 조금 딸려옵니다.
 * (반대로 화면에 내접하는 원으로 잡으면 모서리 쪽 콘텐츠가 누락됩니다)
 */
export function toSearchArea(
  center: LatLngLike,
  northEast: LatLngLike,
): MapSearchArea {
  return {
    mapx: center.lng,
    mapy: center.lat,
    radiusM: Math.round(getDistanceMeters(center, northEast)),
  };
}

/** 반경을 사람이 읽기 좋게. 1km 미만은 m, 그 이상은 소수 첫째 자리까지 km. */
export function formatRadius(radiusM: number) {
  return radiusM < 1000
    ? `${radiusM.toLocaleString()}m`
    : `${(radiusM / 1000).toFixed(1)}km`;
}
