import { env } from "@/shared/config/env";

let sdkPromise: Promise<typeof window.kakao.maps> | null = null;

/**
 * 카카오맵 JS SDK를 1회만 로드합니다. 이미 로드 중/완료면 캐시된 Promise를 그대로 반환합니다.
 * `autoload=false`로 스크립트를 받고 `kakao.maps.load`로 초기화 시점을 직접 제어합니다.
 */
export function loadKakaoMapsSdk() {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("카카오맵 SDK는 브라우저에서만 로드할 수 있습니다."));
      return;
    }

    if (window.kakao?.maps) {
      resolve(window.kakao.maps);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${env.kakaoMapAppKey}&autoload=false`;
    script.async = true;
    script.onerror = () =>
      reject(new Error("카카오맵 SDK 스크립트를 불러오지 못했습니다."));
    script.onload = () => {
      window.kakao.maps.load(() => resolve(window.kakao.maps));
    };

    document.head.appendChild(script);
  });

  return sdkPromise;
}
