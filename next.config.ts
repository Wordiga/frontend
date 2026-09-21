module.exports = {
  output: "standalone",
  /**
   * ⚠️ 임시 CORS 우회 (docs/problem/cors-dev-proxy-workaround.md).
   *
   * 배포 백엔드가 CORS 허용 origin으로 `http://localhost:3000`을 등록하지 않아,
   * 브라우저가 직접 호출하면 CORS 에러가 납니다. `.env`의 `BACKEND_PROXY_TARGET`이
   * 설정된 동안만 Next 서버가 대신 요청을 전달합니다(서버-서버 호출은 CORS 대상이
   * 아님). 로그인(OAuth) 리다이렉트는 이 프록시를 거치지 않아 계속 깨져 있습니다.
   *
   * 되돌리는 법(백엔드가 CORS에 로컬 origin을 추가해주면):
   *   1. 이 rewrites() 블록을 지운다
   *   2. `.env`에서 `BACKEND_PROXY_TARGET`을 지우고 `NEXT_PUBLIC_API_BASE_URL`을
   *      실제 API 주소로 되돌린다
   */
  async rewrites() {
    const backendProxyTarget = process.env.BACKEND_PROXY_TARGET;
    if (!backendProxyTarget) return [];

    return [
      {
        source: "/api-proxy/:path*",
        destination: `${backendProxyTarget}/:path*`,
      },
    ];
  },
  images: {
    // 관광공사(한국관광공사 TourAPI) 콘텐츠 대표 이미지 호스트.
    // 원천 데이터가 http URL로 내려오는 경우가 있어 두 프로토콜을 모두 허용합니다.
    remotePatterns: [
      { protocol: "http", hostname: "tong.visitkorea.or.kr" },
      { protocol: "https", hostname: "tong.visitkorea.or.kr" },
      // ⚠️ [임시] 백엔드 전체 목 모드(docs/problem/backend-full-mock-mode.md)의
      // 관광 콘텐츠 목 데이터가 콘텐츠마다 다른 사진을 보여주려고 씁니다.
      // 실 콘텐츠 ID 없이는 실제 TourAPI 이미지 URL을 알 수 없어 대신 씁니다.
      // 목 모드를 완전히 걷어낼 때 이 줄도 지우세요.
      { protocol: "https", hostname: "picsum.photos" },
      // 소셜 로그인 프로필 이미지 호스트 (Member.profileImage로 저장되는 원본 URL).
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // 카카오 기본 프로필 이미지가 http URL로 내려오는 경우가 있어 두 프로토콜을 모두 허용합니다.
      { protocol: "http", hostname: "*.kakaocdn.net" },
      { protocol: "https", hostname: "*.kakaocdn.net" },
    ],
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              icon: true,
            },
          },
        ],
        as: "*.js",
      },
    },
  },
};
