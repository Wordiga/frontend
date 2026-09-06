module.exports = {
  output: "standalone",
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
